package handlers

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"google.golang.org/protobuf/types/known/timestamppb"

	// Note: These imports will work after running `buf generate`
	// crmpb "github.com/proto-form/example-app/server/internal/gen/crm"
)

// In-memory storage for demo (replace with database in real app)
var contacts = make(map[string]interface{})

// ListContacts returns all contacts
func (h *Handler) ListContacts(w http.ResponseWriter, r *http.Request) {
	// TODO: Implement with generated types after buf generate
	// For now, return mock data
	jsonResponse(w, http.StatusOK, map[string]interface{}{
		"contacts": []map[string]interface{}{
			{
				"id":        "550e8400-e29b-41d4-a716-446655440001",
				"name":      "John Doe",
				"email":     "john@example.com",
				"status":    "CONTACT_STATUS_CUSTOMER",
				"tags":      []string{"vip", "enterprise"},
				"createdAt": time.Now().Format(time.RFC3339),
			},
		},
		"pagination": map[string]interface{}{
			"page":       1,
			"pageSize":   10,
			"totalItems": 1,
			"totalPages": 1,
		},
	})
}

// CreateContact creates a new contact
func (h *Handler) CreateContact(w http.ResponseWriter, r *http.Request) {
	// TODO: Use generated proto types after buf generate
	// req := &crmpb.CreateContactRequest{}
	// if errors := h.parseAndValidate(r, req); errors != nil {
	//     validationErrorResponse(w, errors)
	//     return
	// }

	// For now, demonstrate the validation flow structure
	var body map[string]interface{}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		errorResponse(w, http.StatusBadRequest, "INVALID_JSON", "Invalid request body")
		return
	}

	// Generate ID and timestamps
	id := uuid.New().String()
	now := timestamppb.Now()

	// Create response (mock)
	contact := map[string]interface{}{
		"id":        id,
		"name":      body["name"],
		"email":     body["email"],
		"phone":     body["phone"],
		"company":   body["company"],
		"status":    body["status"],
		"tags":      body["tags"],
		"isActive":  true,
		"createdAt": now.AsTime().Format(time.RFC3339),
		"updatedAt": now.AsTime().Format(time.RFC3339),
	}

	contacts[id] = contact
	jsonResponse(w, http.StatusCreated, contact)
}

// GetContact returns a single contact
func (h *Handler) GetContact(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	contact, exists := contacts[id]
	if !exists {
		errorResponse(w, http.StatusNotFound, "NOT_FOUND", "Contact not found")
		return
	}

	jsonResponse(w, http.StatusOK, contact)
}

// UpdateContact updates a contact
func (h *Handler) UpdateContact(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	_, exists := contacts[id]
	if !exists {
		errorResponse(w, http.StatusNotFound, "NOT_FOUND", "Contact not found")
		return
	}

	var body map[string]interface{}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		errorResponse(w, http.StatusBadRequest, "INVALID_JSON", "Invalid request body")
		return
	}

	// Update (simplified)
	body["id"] = id
	body["updatedAt"] = time.Now().Format(time.RFC3339)
	contacts[id] = body

	jsonResponse(w, http.StatusOK, body)
}

// DeleteContact deletes a contact
func (h *Handler) DeleteContact(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	_, exists := contacts[id]
	if !exists {
		errorResponse(w, http.StatusNotFound, "NOT_FOUND", "Contact not found")
		return
	}

	delete(contacts, id)
	jsonResponse(w, http.StatusOK, map[string]bool{"success": true})
}

// ImportContacts bulk imports contacts
func (h *Handler) ImportContacts(w http.ResponseWriter, r *http.Request) {
	// TODO: Implement with validation
	// This demonstrates bulk validation flow

	var body struct {
		Contacts []map[string]interface{} `json:"contacts"`
		Options  map[string]interface{}   `json:"options"`
	}

	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		errorResponse(w, http.StatusBadRequest, "INVALID_JSON", "Invalid request body")
		return
	}

	created := 0
	var errors []map[string]interface{}

	for i, contact := range body.Contacts {
		// Validate each contact
		// In real implementation, use protovalidate on each CreateContactRequest

		// Check required fields (mock validation)
		if contact["name"] == nil || contact["name"] == "" {
			errors = append(errors, map[string]interface{}{
				"row":     i,
				"field":   "name",
				"message": "Name is required",
			})
			continue
		}

		if contact["email"] == nil || contact["email"] == "" {
			errors = append(errors, map[string]interface{}{
				"row":     i,
				"field":   "email",
				"message": "Email is required",
			})
			continue
		}

		// Create contact
		id := uuid.New().String()
		contact["id"] = id
		contacts[id] = contact
		created++
	}

	jsonResponse(w, http.StatusOK, map[string]interface{}{
		"created": created,
		"updated": 0,
		"skipped": 0,
		"errors":  errors,
	})
}
