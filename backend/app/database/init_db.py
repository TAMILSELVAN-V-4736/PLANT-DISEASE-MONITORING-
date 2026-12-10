from sqlalchemy.orm import Session
from app.models.models import DiseaseKnowledge
from app.knowledge.disease_data import KNOWLEDGE_BASE

def init_db(db: Session):
    # Check if disease knowledge is already seeded
    existing_count = db.query(DiseaseKnowledge).count()
    if existing_count == 0:
        for entry in KNOWLEDGE_BASE:
            dk = DiseaseKnowledge(
                disease_name=entry["disease_name"],
                scientific_name=entry.get("scientific_name"),
                crop_type=entry["crop_type"],
                symptoms=entry["symptoms"],
                symptoms_ta=entry.get("symptoms_ta"),
                possible_causes=entry.get("possible_causes"),
                possible_causes_ta=entry.get("possible_causes_ta"),
                what_to_do_now=entry["what_to_do_now"],
                what_to_do_now_ta=entry.get("what_to_do_now_ta"),
                how_to_reduce_risk=entry["how_to_reduce_risk"],
                how_to_reduce_risk_ta=entry.get("how_to_reduce_risk_ta"),
                prevention=entry["prevention"],
                prevention_ta=entry.get("prevention_ta"),
                management_guidance=entry["management_guidance"],
                management_guidance_ta=entry.get("management_guidance_ta"),
                when_to_contact_expert=entry["when_to_contact_expert"],
                when_to_contact_expert_ta=entry.get("when_to_contact_expert_ta"),
                source_name=entry["source_name"],
                source_url=entry["source_url"],
                verified_at=entry["verified_at"]
            )
            db.add(dk)
        db.commit()
