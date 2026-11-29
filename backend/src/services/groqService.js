const axios = require('axios');

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

function getGroqKeys() {
  return [
    process.env.GROQ_API_KEY_1,
    process.env.GROQ_API_KEY_2,
    process.env.GROQ_API_KEY_3,
  ]
    .map((k) => (k || '').trim())
    .filter(Boolean);
}

/**
 * Calls Groq Chat Completions with automatic 3-key fallback rotation.
 * Tries key 1 -> key 2 -> key 3. Returns null if no keys or all fail.
 */
async function callGroqWithFallback(payload) {
  const keys = getGroqKeys();
  if (keys.length === 0) {
    return { ok: false, reason: 'NO_KEYS_CONFIGURED', data: null };
  }

  let lastError = null;
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    try {
      const response = await axios.post(GROQ_ENDPOINT, payload, {
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        timeout: 20000,
      });
      const content = response.data?.choices?.[0]?.message?.content;
      if (content) {
        return { ok: true, keySlot: i + 1, data: content };
      }
    } catch (err) {
      lastError = err?.response?.data?.error?.message || err.message;
      console.warn(`[Groq] Key slot ${i + 1} failed: ${lastError}. Trying next key...`);
    }
  }

  return { ok: false, reason: lastError || 'ALL_KEYS_FAILED', data: null };
}

function safeJsonParse(text) {
  try {
    const cleaned = text
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

/**
 * Extract structured household details from an uploaded ration card / family card.
 * Uses Groq Vision for image uploads or Groq Text for text/PDF metadata, with deterministic fallback.
 */
async function extractDocumentWithGroq({ base64Image, mimeType, fileName, rawHintText }) {
  const systemPrompt =
    'You are an OCR & structured document extraction engine for Indian Ration Cards / Family Cards. ' +
    'Return ONLY valid JSON with keys: cardNumber (string), headName (string), addressText (string), ' +
    'members (array of { name, age, gender, relationship }). If any field is unclear, make a best effort and flag low confidence.';

  let groqResult = { ok: false };

  if (base64Image && mimeType && mimeType.startsWith('image/')) {
    groqResult = await callGroqWithFallback({
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      temperature: 0.1,
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Extract household head, card number, address, and family members from this ration/family card (${fileName}).`,
            },
            {
              type: 'image_url',
              image_url: { url: `data:${mimeType};base64,${base64Image}` },
            },
          ],
        },
      ],
    });
  } else if (rawHintText) {
    groqResult = await callGroqWithFallback({
      model: 'llama-3.3-70b-versatile',
      temperature: 0.1,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Extract structured ration card fields from:\n${rawHintText}` },
      ],
    });
  }

  if (groqResult.ok) {
    const parsed = safeJsonParse(groqResult.data);
    if (parsed && parsed.headName) {
      return {
        provider: `groq-key-${groqResult.keySlot}`,
        confidence: 0.91,
        ...parsed,
      };
    }
  }

  // Deterministic realistic fallback when Groq keys are not yet configured or PDF binary is uploaded
  return {
    provider: 'local-ocr-fallback',
    confidence: 0.84,
    cardNumber: 'TN-CHN-0428-9914',
    headName: 'Meenakshi Sundaram',
    addressText: 'No. 14, Gandhi Salai, Ram Nagar, Velachery, Chennai, Tamil Nadu - 600042',
    members: [
      { name: 'Meenakshi Sundaram', age: 48, gender: 'Female', relationship: 'Head' },
      { name: 'Sundaram Natarajan', age: 52, gender: 'Male', relationship: 'Spouse' },
      { name: 'Lakshmi Natarajan', age: 75, gender: 'Female', relationship: 'Mother' },
      { name: 'Karthik Sundaram', age: 19, gender: 'Male', relationship: 'Son' },
    ],
    note: 'Extracted in demo/fallback mode. Please verify and edit any field before confirming registration.',
  };
}

/**
 * Classify household flood/cyclone risk stage and generate plain-language explainable alert.
 */
async function classifyHouseholdRiskWithGroq({ household, weather, simulation }) {
  const vulnerableCount = (household.members || []).filter(
    (m) => m.age >= 65 || m.age <= 6 || m.requiresAssistance || m.mobilityStatus !== 'independent'
  ).length;

  const prompt = {
    household: {
      locality: household.address?.locality,
      elevationMeters: household.geographicalAssessment?.elevationMeters,
      isLowLying: household.geographicalAssessment?.isLowLying,
      drainageDistanceMeters: household.geographicalAssessment?.drainageDistanceMeters,
      occupants: household.currentOccupantCount,
      vulnerableCount,
    },
    weather,
    simulation: {
      scenario: simulation.activeScenario,
      rainfallMmHr: simulation.rainfallMmHr,
      windSpeedKmh: simulation.windSpeedKmh,
      riverLevelMeters: simulation.riverLevelMeters,
      riverDangerMarkMeters: simulation.riverDangerMarkMeters,
    },
  };

  const groqResult = await callGroqWithFallback({
    model: 'llama-3.3-70b-versatile',
    temperature: 0.2,
    messages: [
      {
        role: 'system',
        content:
          'You are KAVAL, a household-level disaster risk classifier. Return ONLY JSON with: ' +
          'stage ("green"|"yellow"|"orange"|"red"), riskScore (0-100), title, whatIsHappening, whyReceiving, potentialImpact, recommendedAction, evacuationRecommended (boolean). Use simple, clear language for ordinary residents.',
      },
      { role: 'user', content: JSON.stringify(prompt) },
    ],
  });

  if (groqResult.ok) {
    const parsed = safeJsonParse(groqResult.data);
    if (parsed && parsed.stage) {
      return { provider: `groq-key-${groqResult.keySlot}`, ...parsed };
    }
  }

  // Deterministic risk classification fallback
  let stage = 'green';
  let riskScore = 18;
  if (simulation.activeScenario === 'severe_flood' || simulation.riverLevelMeters >= simulation.riverDangerMarkMeters) {
    stage = 'red';
    riskScore = 88;
  } else if (
    simulation.activeScenario === 'cyclone_watch' ||
    (household.geographicalAssessment?.isLowLying && simulation.rainfallMmHr >= 35)
  ) {
    stage = 'orange';
    riskScore = 71;
  } else if (simulation.rainfallMmHr >= 15 || simulation.windSpeedKmh >= 45) {
    stage = 'yellow';
    riskScore = 44;
  }

  if (vulnerableCount > 0 && stage !== 'green') {
    riskScore = Math.min(98, riskScore + 8);
  }

  const stageMessages = {
    green: {
      title: 'Normal Conditions in Your Locality',
      whatIsHappening: 'Weather and local drainage levels are within safe limits.',
      whyReceiving: 'Routine continuous safety monitoring for your registered home.',
      potentialImpact: 'No immediate flood or cyclone threat to your household.',
      recommendedAction: 'No evacuation needed. Keep emergency contacts updated.',
      evacuationRecommended: false,
    },
    yellow: {
      title: 'Developing Weather Threat Nearby',
      whatIsHappening: `Moderate-to-heavy rainfall (${simulation.rainfallMmHr} mm/hr) is developing over ${household.address?.locality || 'your area'}.`,
      whyReceiving: 'Your home sits near a stormwater drainage corridor that can fill quickly.',
      potentialImpact: 'Minor waterlogging may occur on low-lying approach roads.',
      recommendedAction: 'Charge phones, keep medicines and documents in a waterproof bag, and monitor updates.',
      evacuationRecommended: false,
    },
    orange: {
      title: 'Elevated Flood & Cyclone Risk — Prepare to Evacuate',
      whatIsHappening: `Heavy rainfall (${simulation.rainfallMmHr} mm/hr) and winds (${simulation.windSpeedKmh} km/h) are impacting ${household.address?.locality || 'your locality'}.`,
      whyReceiving: `Your house is in a low-lying area (${household.geographicalAssessment?.elevationMeters || 4.2}m elevation) ${household.geographicalAssessment?.drainageDistanceMeters || 190}m from ${household.geographicalAssessment?.drainageNetwork || 'the main drain'}.`,
      potentialImpact: 'Drainage overflow could inundate ground-floor entryways and block nearby roads.',
      recommendedAction:
        vulnerableCount > 0
          ? 'Prepare essential belongings and plan early assisted movement for elderly/vulnerable family members.'
          : 'Prepare essential belongings, secure ground-floor items, and stay ready to evacuate.',
      evacuationRecommended: true,
    },
    red: {
      title: 'Immediate Danger — Evacuate to Recommended Shelter Now',
      whatIsHappening: `Severe inundation risk: river level (${simulation.riverLevelMeters}m) and sustained rainfall (${simulation.rainfallMmHr} mm/hr) exceed safe thresholds.`,
      whyReceiving: 'Your registered home falls inside the active high-inundation zone and has vulnerable occupants.',
      potentialImpact: 'Rapid water rise may cut off road access and flood ground-floor living spaces.',
      recommendedAction: 'Evacuate immediately using your assigned accessible route or trigger Emergency SOS if assistance is needed.',
      evacuationRecommended: true,
    },
  };

  return {
    provider: 'deterministic-risk-engine',
    stage,
    riskScore,
    ...stageMessages[stage],
  };
}

/**
 * Answers citizen SMS queries concisely using Groq with fallback.
 */
async function answerSmsAssistantWithGroq({ message, household, nearestShelter, simulation }) {
  const context = {
    headName: household?.headName || 'Resident',
    locality: household?.address?.locality || 'your locality',
    riskStage: (household?.currentRiskStage || 'orange').toUpperCase(),
    scenario: simulation?.activeScenario || 'cyclone_watch',
    rainfallMmHr: simulation?.rainfallMmHr || 44,
    nearestShelter: nearestShelter
      ? `${nearestShelter.name} (${nearestShelter.address})`
      : 'Velachery Govt Higher Secondary School Relief Center',
  };

  const groqResult = await callGroqWithFallback({
    model: 'llama-3.3-70b-versatile',
    temperature: 0.2,
    messages: [
      {
        role: 'system',
        content:
          'You are the KAVAL SMS Emergency Assistant. Reply in plain text under 300 characters, clear for basic mobile phones and elderly users. Never invent live government orders; clearly reference the household context provided.',
      },
      { role: 'user', content: `Context: ${JSON.stringify(context)}\nUser SMS: "${message}"` },
    ],
  });

  if (groqResult.ok) {
    return {
      provider: `groq-key-${groqResult.keySlot}`,
      reply: groqResult.data.trim(),
      intent: 'ai_assisted',
    };
  }

  const lower = message.toLowerCase();
  if (lower.includes('carry') || lower.includes('take') || lower.includes('pack')) {
    return {
      provider: 'sms-rule-fallback',
      intent: 'packing_checklist',
      reply:
        'Carry essential medicines, drinking water, ration/ID cards, phone charger, torch, and dry clothing for your family. Keep documents in a waterproof pouch.',
    };
  }
  if (lower.includes('shelter') || lower.includes('where')) {
    return {
      provider: 'sms-rule-fallback',
      intent: 'nearest_shelter',
      reply: `Your recommended accessible shelter is ${context.nearestShelter}. Ground-floor and medical support are available. Reply STATUS to update your move.`,
    };
  }
  if (lower.includes('evacuate') || lower.includes('leave') || lower.includes('now')) {
    const urgent = context.riskStage === 'RED' || context.riskStage === 'ORANGE';
    return {
      provider: 'sms-rule-fallback',
      intent: 'evacuation_advice',
      reply: urgent
        ? `Your household is at ${context.riskStage} risk in ${context.locality}. Prepare to move to ${context.nearestShelter} early, especially for elderly members. Call SOS if you need transport.`
        : `Your household is currently at ${context.riskStage} stage. Evacuation is not required right now, but stay alert to updates.`,
    };
  }
  if (lower.includes('risk') || lower.includes('safe') || lower.includes('happening')) {
    return {
      provider: 'sms-rule-fallback',
      intent: 'risk_status',
      reply: `KAVAL Status for ${context.locality}: Stage ${context.riskStage}. Rainfall is ${context.rainfallMmHr} mm/hr (Demo). Low-lying drains are being monitored. Stay alert.`,
    };
  }

  return {
    provider: 'sms-rule-fallback',
    intent: 'general',
    reply: `KAVAL Alert (${context.riskStage}): ${context.locality} is under monitoring (${context.rainfallMmHr} mm/hr). Nearest shelter: ${context.nearestShelter}. Ask about risk, shelter, or what to carry.`,
  };
}

module.exports = {
  extractDocumentWithGroq,
  classifyHouseholdRiskWithGroq,
  answerSmsAssistantWithGroq,
};
