import unittest

from main import AlternativeInput, CriterionInput, SawRequest, calculate_saw


class SawCalculationTests(unittest.TestCase):
    def setUp(self):
        self.payload = SawRequest(
            criteria=[
                CriterionInput(id="c1", name="Quality", weight=2, type="benefit"),
                CriterionInput(id="c2", name="Cost", weight=1, type="cost")
            ],
            alternatives=[
                AlternativeInput(id="a1", name="Option A", scores=[3, 4]),
                AlternativeInput(id="a2", name="Option B", scores=[5, 2])
            ]
        )

    def test_normalization_and_ranking(self):
        result = calculate_saw(self.payload)
        self.assertEqual(result["results"][0]["alternative_id"], "a2")
        self.assertAlmostEqual(result["normalized_weights"][0]["normalized_weight"], 2 / 3)
        self.assertAlmostEqual(result["normalization_matrix"][0]["values"][0], 0.6)
        self.assertAlmostEqual(result["normalization_matrix"][0]["values"][1], 0.5)
        self.assertAlmostEqual(result["results"][0]["final_score"], 1.0)

    def test_cost_uses_minimum_divided_by_value(self):
        result = calculate_saw(self.payload)
        self.assertAlmostEqual(result["normalization_matrix"][1]["values"][0], 1.0)

    def test_zero_score_is_rejected(self):
        self.payload.alternatives[0].scores[1] = 0
        with self.assertRaisesRegex(ValueError, "1 sampai 5"):
            calculate_saw(self.payload)

    def test_zero_total_weight_is_rejected(self):
        self.payload.criteria[0].weight = 0
        self.payload.criteria[1].weight = 0
        with self.assertRaisesRegex(ValueError, "Total bobot"):
            calculate_saw(self.payload)


    def test_values_outside_scale_are_rejected(self):
        self.payload.alternatives[0].scores[0] = 6
        with self.assertRaisesRegex(ValueError, "1 sampai 5"):
            calculate_saw(self.payload)

    def test_fractional_values_are_rejected(self):
        self.payload.alternatives[0].scores[0] = 2.5
        with self.assertRaisesRegex(ValueError, "1 sampai 5"):
            calculate_saw(self.payload)


if __name__ == "__main__":
    unittest.main()
