from typing import Optional, Dict, Any, List
from sqlalchemy.orm import Session
from app.models.models import DiseaseKnowledge
from app.schemas.schemas import DiseaseGuidance

class AgriculturalAdvisor:
    """
    Agricultural guidance service delivering verified research-backed advisories from
    TNAU, ICAR, CPRI, and CICR without hallucinating chemical prescriptions.
    """
    def __init__(self):
        pass

    def get_guidance(self, db: Session, disease_name: str) -> Optional[DiseaseGuidance]:
        record = db.query(DiseaseKnowledge).filter(DiseaseKnowledge.disease_name == disease_name).first()
        if not record:
            return None
        return DiseaseGuidance(
            disease_name=record.disease_name,
            scientific_name=record.scientific_name,
            crop_type=record.crop_type,
            symptoms=record.symptoms,
            symptoms_ta=record.symptoms_ta,
            possible_causes=record.possible_causes,
            possible_causes_ta=record.possible_causes_ta,
            what_to_do_now=record.what_to_do_now,
            what_to_do_now_ta=record.what_to_do_now_ta,
            how_to_reduce_risk=record.how_to_reduce_risk,
            how_to_reduce_risk_ta=record.how_to_reduce_risk_ta,
            prevention=record.prevention,
            prevention_ta=record.prevention_ta,
            management_guidance=record.management_guidance,
            management_guidance_ta=record.management_guidance_ta,
            when_to_contact_expert=record.when_to_contact_expert,
            when_to_contact_expert_ta=record.when_to_contact_expert_ta,
            source_name=record.source_name,
            source_url=record.source_url,
            verified_at=record.verified_at
        )

    def answer_query(self, db: Session, question: str, crop_type: Optional[str], predicted_disease: Optional[str], language: str = "en") -> Dict[str, Any]:
        """
        Conversational assistant rooted in the verified agricultural knowledge repository.
        Answers farmers' questions safely in English and Tamil.
        """
        q_lower = question.lower()
        is_ta = (language == "ta")

        # Find knowledge record if predicted disease is supplied
        record = None
        if predicted_disease:
            record = db.query(DiseaseKnowledge).filter(DiseaseKnowledge.disease_name == predicted_disease).first()

        # If no specific disease context, search knowledge base by crop or keyword
        if not record and crop_type:
            record = db.query(DiseaseKnowledge).filter(DiseaseKnowledge.crop_type == crop_type).first()

        if not record:
            if is_ta:
                return {
                    "answer": "மன்னிக்கவும், உங்கள் குறிப்பிட்ட கேள்விக்கு வேளாண் களஞ்சியத்தில் நேரடித் தகவல் இல்லை. அருகில் உள்ள வேளாண் அறிவியல் மையம் (KVK) அல்லது வட்டார வேளாண் விரிவாக்க அலுவலரை அணுகி ஆலோசனை பெறவும்.",
                    "context_used": "General Advisory",
                    "suggested_followups": ["தக்காளி நோய்கள் பற்றி கூறு", "நெல் இலைக்கருகல் அறிகுறிகள் என்ன?"],
                    "source_reference": "ICAR-TNAU Extension Guidelines",
                    "disclaimer": "இணைய அடிப்படையிலான பரிந்துரைகள் கள ஆய்வு மற்றும் மண் பரிசோதனைக்கு மாற்றாகாது."
                }
            return {
                "answer": "I don't have verified trial data for that specific phrasing in my agricultural repository. For safe, locally calibrated guidance, please consult your district Krishi Vigyan Kendra (KVK) or Assistant Agricultural Officer.",
                "context_used": "General Advisory",
                "suggested_followups": ["What should I do immediately?", "How can I prevent this in the next season?", "When should I consult an expert?"],
                "source_reference": "ICAR Extension Advisory Service",
                "disclaimer": "Digital advisories are supportive guides and do not replace physical field inspection by an accredited agronomist."
            }

        # Intent detection
        # 1. Immediate action / what to do now
        if any(term in q_lower for term in ["next", "now", "do", "action", "step", "என்ன செய்ய", "உடனடி"]):
            ans = record.what_to_do_now_ta if (is_ta and record.what_to_do_now_ta) else record.what_to_do_now
            followups = [
                "வேளாண் அலுவலரை எப்போது அணுக வேண்டும்?" if is_ta else "When should I contact an agricultural expert?",
                "அடுத்த பருவத்தில் இதை எவ்வாறு தடுக்கலாம்?" if is_ta else "How can I prevent spread to adjacent rows?"
            ]
            return {
                "answer": f"📌 **{'உடனடி நடவடிக்கை' if is_ta else 'Immediate Recommended Action'}:**\n{ans}",
                "context_used": record.disease_name,
                "suggested_followups": followups,
                "source_reference": f"{record.source_name} ({record.verified_at})",
                "disclaimer": "Always follow product safety labels and wear protective equipment during foliar applications."
            }

        # 2. Symptoms / Causes
        if any(term in q_lower for term in ["symptom", "cause", "why", "reason", "அறிகுறி", "காரணம்"]):
            symptom_text = record.symptoms_ta if (is_ta and record.symptoms_ta) else record.symptoms
            cause_text = record.possible_causes_ta if (is_ta and record.possible_causes_ta) else (record.possible_causes or "")
            ans = f"🌱 **{'அறிகுறிகள்' if is_ta else 'Symptoms'}:** {symptom_text}\n\n🔍 **{'காரணங்கள்' if is_ta else 'Contributing Conditions'}:** {cause_text}"
            followups = [
                "உடனடியாக என்ன செய்ய வேண்டும்?" if is_ta else "What should I do right now?",
                "தடுப்பு முறைகள் என்ன?" if is_ta else "What are the preventive measures?"
            ]
            return {
                "answer": ans,
                "context_used": record.disease_name,
                "suggested_followups": followups,
                "source_reference": f"{record.source_name} ({record.verified_at})",
                "disclaimer": "Environmental humidity and temperature significantly affect disease progression."
            }

        # 3. Prevention / Spread control
        if any(term in q_lower for term in ["prevent", "control", "stop", "spread", "தடுக்க", "பரவாமல்"]):
            ans = record.prevention_ta if (is_ta and record.prevention_ta) else record.prevention
            spread = record.how_to_reduce_risk_ta if (is_ta and record.how_to_reduce_risk_ta) else record.how_to_reduce_risk
            full_ans = f"🛡️ **{'தடுப்பு முறைகள்' if is_ta else 'Prevention'}:** {ans}\n\n⚠️ **{'பரவலை குறைக்கும் வழிமுறைகள்' if is_ta else 'How to Reduce Spread'}:** {spread}"
            followups = [
                "உடனடியாக என்ன செய்ய வேண்டும்?" if is_ta else "What should I do right now?",
                "வேளாண் வல்லுநரை எப்போது அணுக வேண்டும்?" if is_ta else "When should I consult an expert?"
            ]
            return {
                "answer": full_ans,
                "context_used": record.disease_name,
                "suggested_followups": followups,
                "source_reference": f"{record.source_name} ({record.verified_at})",
                "disclaimer": "Crop rotation and disease-free seeds are the most effective long-term defense."
            }

        # 4. Expert assistance
        if any(term in q_lower for term in ["expert", "officer", "call", "help", "அலுவலர்", "வல்லுநர்"]):
            ans = record.when_to_contact_expert_ta if (is_ta and record.when_to_contact_expert_ta) else record.when_to_contact_expert
            return {
                "answer": f"📞 **{'வல்லுநர் ஆலோசனை' if is_ta else 'When to Contact Agricultural Expert'}:**\n{ans}",
                "context_used": record.disease_name,
                "suggested_followups": [
                    "உடனடி நடவடிக்கை என்ன?" if is_ta else "What immediate action should I take?"
                ],
                "source_reference": f"{record.source_name} ({record.verified_at})",
                "disclaimer": "Contact your nearest Krishi Vigyan Kendra (KVK) or Assistant Agricultural Officer."
            }

        # Fallback comprehensive synthesis
        mgmt = record.management_guidance_ta if (is_ta and record.management_guidance_ta) else record.management_guidance
        action = record.what_to_do_now_ta if (is_ta and record.what_to_do_now_ta) else record.what_to_do_now
        return {
            "answer": f"🌾 **{record.disease_name} - {'பரிந்துரைக்கப்பட்ட வழிகாட்டுதல்' if is_ta else 'Recommended Guidance'}:**\n\n1. **{'உடனடி நடவடிக்கை' if is_ta else 'Immediate Action'}:** {action}\n\n2. **{'மேலாண்மை' if is_ta else 'Management'}:** {mgmt}",
            "context_used": record.disease_name,
            "suggested_followups": [
                "இதை எவ்வாறு தடுப்பது?" if is_ta else "How can I prevent this disease?",
                "வல்லுநரை எப்போது சந்திக்க வேண்டும்?" if is_ta else "When should I contact an expert?"
            ],
            "source_reference": f"{record.source_name} ({record.verified_at})",
            "disclaimer": "Guidance formulated in accordance with state agricultural university extension standards."
        }

advisor = AgriculturalAdvisor()
