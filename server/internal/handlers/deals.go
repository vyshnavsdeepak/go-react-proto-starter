package handlers

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

// In-memory storage for deals
var deals = make(map[string]interface{})

// ListDeals returns all deals
func (h *Handler) ListDeals(w http.ResponseWriter, r *http.Request) {
	jsonResponse(w, http.StatusOK, map[string]interface{}{
		"deals": []map[string]interface{}{
			{
				"id":          "550e8400-e29b-41d4-a716-446655440010",
				"contactId":   "550e8400-e29b-41d4-a716-446655440001",
				"title":       "Enterprise License Deal",
				"valueCents":  50000000, // $500,000
				"currency":    "USD",
				"stage":       "DEAL_STAGE_PROPOSAL",
				"probability": 60,
				"products": []map[string]interface{}{
					{
						"id":             uuid.New().String(),
						"name":           "Enterprise License",
						"quantity":       10,
						"unitPriceCents": 5000000,
						"discountPercent": 0,
					},
				},
				"createdAt": time.Now().Format(time.RFC3339),
			},
		},
		"pagination": map[string]interface{}{
			"page":       1,
			"pageSize":   10,
			"totalItems": 1,
			"totalPages": 1,
		},
		"stats": map[string]interface{}{
			"totalValueCents": 50000000,
			"totalDeals":      1,
			"wonDeals":        0,
			"lostDeals":       0,
			"avgProbability":  60.0,
		},
	})
}

// CreateDeal creates a new deal
func (h *Handler) CreateDeal(w http.ResponseWriter, r *http.Request) {
	var body map[string]interface{}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		errorResponse(w, http.StatusBadRequest, "INVALID_JSON", "Invalid request body")
		return
	}

	// TODO: Use protovalidate with generated types
	// Validation rules to check:
	// - contact_id required, uuid format
	// - title required, 3-200 chars
	// - value_cents >= 0
	// - currency in allowed list
	// - probability 0-100
	// - products min 1 item

	id := uuid.New().String()
	now := time.Now().Format(time.RFC3339)

	deal := map[string]interface{}{
		"id":        id,
		"contactId": body["contactId"],
		"title":     body["title"],
		"valueCents": body["valueCents"],
		"currency":  body["currency"],
		"stage":     body["stage"],
		"priority":  body["priority"],
		"probability": body["probability"],
		"products":  body["products"],
		"expectedCloseDate": body["expectedCloseDate"],
		"createdAt": now,
		"updatedAt": now,
	}

	deals[id] = deal
	jsonResponse(w, http.StatusCreated, deal)
}

// GetDeal returns a single deal
func (h *Handler) GetDeal(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	deal, exists := deals[id]
	if !exists {
		errorResponse(w, http.StatusNotFound, "NOT_FOUND", "Deal not found")
		return
	}

	jsonResponse(w, http.StatusOK, deal)
}

// UpdateDeal updates a deal
func (h *Handler) UpdateDeal(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	existing, exists := deals[id]
	if !exists {
		errorResponse(w, http.StatusNotFound, "NOT_FOUND", "Deal not found")
		return
	}

	var body map[string]interface{}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		errorResponse(w, http.StatusBadRequest, "INVALID_JSON", "Invalid request body")
		return
	}

	// Merge with existing
	existingMap := existing.(map[string]interface{})
	for k, v := range body {
		if v != nil {
			existingMap[k] = v
		}
	}
	existingMap["updatedAt"] = time.Now().Format(time.RFC3339)

	deals[id] = existingMap
	jsonResponse(w, http.StatusOK, existingMap)
}

// DeleteDeal deletes a deal
func (h *Handler) DeleteDeal(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	_, exists := deals[id]
	if !exists {
		errorResponse(w, http.StatusNotFound, "NOT_FOUND", "Deal not found")
		return
	}

	delete(deals, id)
	jsonResponse(w, http.StatusOK, map[string]bool{"success": true})
}
