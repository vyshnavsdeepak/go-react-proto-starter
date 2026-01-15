package handlers

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

// In-memory storage for activities
var activities = make(map[string]interface{})

// ListActivities returns all activities
func (h *Handler) ListActivities(w http.ResponseWriter, r *http.Request) {
	contactID := r.URL.Query().Get("contactId")
	dealID := r.URL.Query().Get("dealId")

	// Filter activities (mock implementation)
	var filtered []interface{}
	for _, activity := range activities {
		actMap := activity.(map[string]interface{})
		if contactID != "" && actMap["contactId"] != contactID {
			continue
		}
		if dealID != "" && actMap["dealId"] != dealID {
			continue
		}
		filtered = append(filtered, activity)
	}

	jsonResponse(w, http.StatusOK, map[string]interface{}{
		"activities": filtered,
		"pagination": map[string]interface{}{
			"page":       1,
			"pageSize":   10,
			"totalItems": len(filtered),
			"totalPages": 1,
		},
	})
}

// CreateActivity creates a new activity
func (h *Handler) CreateActivity(w http.ResponseWriter, r *http.Request) {
	var body map[string]interface{}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		errorResponse(w, http.StatusBadRequest, "INVALID_JSON", "Invalid request body")
		return
	}

	// TODO: Use protovalidate with generated types
	// The oneof activity_type validation is critical here:
	// - Exactly one of call, email, meeting, note, task must be set
	// - Each has its own nested validation rules

	// Detect activity type from request
	activityType := ""
	var activityData interface{}

	if call, ok := body["call"]; ok && call != nil {
		activityType = "call"
		activityData = call
	} else if email, ok := body["email"]; ok && email != nil {
		activityType = "email"
		activityData = email
	} else if meeting, ok := body["meeting"]; ok && meeting != nil {
		activityType = "meeting"
		activityData = meeting
	} else if note, ok := body["note"]; ok && note != nil {
		activityType = "note"
		activityData = note
	} else if task, ok := body["task"]; ok && task != nil {
		activityType = "task"
		activityData = task
	}

	if activityType == "" {
		validationErrorResponse(w, []ValidationError{
			{Field: "activity_type", Message: "Exactly one activity type must be specified"},
		})
		return
	}

	id := uuid.New().String()
	now := time.Now().Format(time.RFC3339)

	activity := map[string]interface{}{
		"id":           id,
		"contactId":    body["contactId"],
		"dealId":       body["dealId"],
		activityType:   activityData,
		"createdBy":    body["createdBy"],
		"createdAt":    now,
		"updatedAt":    now,
	}

	activities[id] = activity
	jsonResponse(w, http.StatusCreated, activity)
}

// GetActivity returns a single activity
func (h *Handler) GetActivity(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	activity, exists := activities[id]
	if !exists {
		errorResponse(w, http.StatusNotFound, "NOT_FOUND", "Activity not found")
		return
	}

	jsonResponse(w, http.StatusOK, activity)
}

// UpdateActivity updates an activity
func (h *Handler) UpdateActivity(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	existing, exists := activities[id]
	if !exists {
		errorResponse(w, http.StatusNotFound, "NOT_FOUND", "Activity not found")
		return
	}

	var body map[string]interface{}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		errorResponse(w, http.StatusBadRequest, "INVALID_JSON", "Invalid request body")
		return
	}

	existingMap := existing.(map[string]interface{})
	for k, v := range body {
		if v != nil {
			existingMap[k] = v
		}
	}
	existingMap["updatedAt"] = time.Now().Format(time.RFC3339)

	activities[id] = existingMap
	jsonResponse(w, http.StatusOK, existingMap)
}

// DeleteActivity deletes an activity
func (h *Handler) DeleteActivity(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	_, exists := activities[id]
	if !exists {
		errorResponse(w, http.StatusNotFound, "NOT_FOUND", "Activity not found")
		return
	}

	delete(activities, id)
	jsonResponse(w, http.StatusOK, map[string]bool{"success": true})
}

// GetActivityTimeline returns grouped activities
func (h *Handler) GetActivityTimeline(w http.ResponseWriter, r *http.Request) {
	contactID := r.URL.Query().Get("contactId")

	// Group activities by date (mock)
	days := []map[string]interface{}{
		{
			"date": time.Now().Format("2006-01-02"),
			"activities": []map[string]interface{}{
				{
					"id":        uuid.New().String(),
					"contactId": contactID,
					"note": map[string]interface{}{
						"content":  "Initial contact made",
						"isPinned": false,
					},
					"createdAt": time.Now().Format(time.RFC3339),
				},
			},
		},
	}

	jsonResponse(w, http.StatusOK, map[string]interface{}{
		"days":            days,
		"totalActivities": 1,
	})
}
