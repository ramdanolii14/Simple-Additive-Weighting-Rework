from math import isfinite
from typing import Literal

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict


class CriterionInput(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    id: str
    name: str
    weight: float
    type: Literal["benefit", "cost"]


class AlternativeInput(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    id: str
    name: str
    scores: list[float]


class SawRequest(BaseModel):
    criteria: list[CriterionInput]
    alternatives: list[AlternativeInput]


app = FastAPI(title="SAW Calculation Engine", version="1.0.0")


def rounded(value: float) -> float:
    return round(value, 8)


def calculate_saw(payload: SawRequest) -> dict:
    criteria = payload.criteria
    alternatives = payload.alternatives

    if not criteria:
        raise ValueError("Minimal satu kriteria harus tersedia.")
    if not alternatives:
        raise ValueError("Minimal satu alternatif harus tersedia.")

    criterion_ids = [item.id for item in criteria]
    alternative_ids = [item.id for item in alternatives]
    if len(set(criterion_ids)) != len(criterion_ids):
        raise ValueError("ID setiap kriteria harus unik.")
    if len(set(alternative_ids)) != len(alternative_ids):
        raise ValueError("ID setiap alternatif harus unik.")

    for index, criterion in enumerate(criteria, start=1):
        if not criterion.id.strip():
            raise ValueError(f"ID kriteria C{index} tidak boleh kosong.")
        if not criterion.name.strip():
            raise ValueError(f"Nama kriteria C{index} belum diisi.")
        if not isfinite(criterion.weight) or criterion.weight < 0:
            raise ValueError(f"Bobot kriteria {criterion.name} harus berupa angka yang valid dan tidak negatif.")

    for index, alternative in enumerate(alternatives, start=1):
        if not alternative.id.strip():
            raise ValueError(f"ID alternatif ke-{index} tidak boleh kosong.")
        if not alternative.name.strip():
            raise ValueError(f"Nama alternatif ke-{index} belum diisi.")
        if len(alternative.scores) != len(criteria):
            raise ValueError(f"Jumlah nilai {alternative.name} tidak sesuai dengan jumlah kriteria.")
        for criterion, value in zip(criteria, alternative.scores):
            if not isfinite(value) or not value.is_integer() or value < 1 or value > 5:
                raise ValueError(f"Nilai {alternative.name} pada kriteria {criterion.name} harus berupa bilangan bulat dari 1 sampai 5.")

    total_weight = sum(item.weight for item in criteria)
    if not isfinite(total_weight) or total_weight <= 0:
        raise ValueError("Total bobot harus lebih besar dari 0.")

    normalized_weights = [item.weight / total_weight for item in criteria]
    columns = [
        [alternative.scores[column_index] for alternative in alternatives]
        for column_index in range(len(criteria))
    ]
    minimums = [min(column) for column in columns]
    maximums = [max(column) for column in columns]

    normalized_rows = []
    weighted_rows = []
    ranking_items = []

    for alternative in alternatives:
        normalized = []
        weighted = []
        for column_index, criterion in enumerate(criteria):
            value = alternative.scores[column_index]
            if criterion.type == "cost":
                normalized_value = minimums[column_index] / value
            else:
                normalized_value = value / maximums[column_index]
            weighted_value = normalized_value * normalized_weights[column_index]
            normalized.append(normalized_value)
            weighted.append(weighted_value)

        preference = sum(weighted)
        normalized_rows.append({
            "alternative_id": alternative.id,
            "name": alternative.name,
            "values": [rounded(value) for value in normalized]
        })
        weighted_rows.append({
            "alternative_id": alternative.id,
            "name": alternative.name,
            "values": [rounded(value) for value in weighted]
        })
        ranking_items.append({
            "alternative_id": alternative.id,
            "alternative_name": alternative.name,
            "normalized_scores": [rounded(value) for value in normalized],
            "weighted_scores": [rounded(value) for value in weighted],
            "final_score_raw": preference
        })

    ranking_items.sort(key=lambda item: item["final_score_raw"], reverse=True)
    results = []
    for rank, item in enumerate(ranking_items, start=1):
        results.append({
            "rank": rank,
            "alternative_id": item["alternative_id"],
            "alternative_name": item["alternative_name"],
            "normalized_scores": item["normalized_scores"],
            "weighted_scores": item["weighted_scores"],
            "final_score": rounded(item["final_score_raw"])
        })

    return {
        "normalized_weights": [
            {
                "criterion_id": criterion.id,
                "name": criterion.name,
                "weight": rounded(criterion.weight),
                "normalized_weight": rounded(normalized_weights[index])
            }
            for index, criterion in enumerate(criteria)
        ],
        "criteria_ranges": [
            {
                "criterion_id": criterion.id,
                "min_value": rounded(minimums[index]),
                "max_value": rounded(maximums[index])
            }
            for index, criterion in enumerate(criteria)
        ],
        "decision_matrix": [
            {
                "alternative_id": alternative.id,
                "name": alternative.name,
                "values": [rounded(value) for value in alternative.scores]
            }
            for alternative in alternatives
        ],
        "normalization_matrix": normalized_rows,
        "weighted_matrix": weighted_rows,
        "results": results
    }


@app.get("/health")
def health():
    return {"status": "ok", "service": "saw-calculation-engine"}


@app.post("/calculate")
def calculate(payload: SawRequest):
    try:
        return calculate_saw(payload)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
