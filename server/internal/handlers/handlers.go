package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/bufbuild/protovalidate-go"
	"google.golang.org/protobuf/encoding/protojson"
	"google.golang.org/protobuf/proto"
)

// Handler holds dependencies for HTTP handlers
type Handler struct {
	validator *protovalidate.Validator
	// In a real app, add database connections here
}

// New creates a new Handler
func New(validator *protovalidate.Validator) *Handler {
	return &Handler{
		validator: validator,
	}
}

// ValidationError represents a field-level validation error
type ValidationError struct {
	Field   string `json:"field"`
	Message string `json:"message"`
}

// APIError represents an API error response
type APIError struct {
	Code    string            `json:"code"`
	Message string            `json:"message"`
	Errors  []ValidationError `json:"errors,omitempty"`
}

// jsonResponse writes a JSON response
func jsonResponse(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

// protoResponse writes a proto message as JSON
func protoResponse(w http.ResponseWriter, status int, msg proto.Message) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)

	marshaler := protojson.MarshalOptions{
		EmitUnpopulated: true,
		UseProtoNames:   false, // Use camelCase for JSON
	}

	bytes, err := marshaler.Marshal(msg)
	if err != nil {
		http.Error(w, "Failed to marshal response", http.StatusInternalServerError)
		return
	}

	w.Write(bytes)
}

// errorResponse writes an error response
func errorResponse(w http.ResponseWriter, status int, code, message string) {
	jsonResponse(w, status, APIError{
		Code:    code,
		Message: message,
	})
}

// validationErrorResponse writes validation errors
func validationErrorResponse(w http.ResponseWriter, errors []ValidationError) {
	jsonResponse(w, http.StatusBadRequest, APIError{
		Code:    "VALIDATION_ERROR",
		Message: "Request validation failed",
		Errors:  errors,
	})
}

// parseAndValidate parses JSON body into proto message and validates it
func (h *Handler) parseAndValidate(r *http.Request, msg proto.Message) []ValidationError {
	// Parse JSON into proto message
	unmarshaler := protojson.UnmarshalOptions{
		DiscardUnknown: true,
	}

	decoder := json.NewDecoder(r.Body)
	var rawJSON json.RawMessage
	if err := decoder.Decode(&rawJSON); err != nil {
		return []ValidationError{{Field: "_body", Message: "Invalid JSON"}}
	}

	if err := unmarshaler.Unmarshal(rawJSON, msg); err != nil {
		return []ValidationError{{Field: "_body", Message: err.Error()}}
	}

	// Validate using protovalidate
	if err := h.validator.Validate(msg); err != nil {
		// Convert protovalidate errors to our format
		return convertValidationErrors(err)
	}

	return nil
}

// convertValidationErrors converts protovalidate errors to ValidationError slice
func convertValidationErrors(err error) []ValidationError {
	// protovalidate returns *protovalidate.ValidationError
	valErr, ok := err.(*protovalidate.ValidationError)
	if !ok {
		return []ValidationError{{Field: "_unknown", Message: err.Error()}}
	}

	var errors []ValidationError
	for _, violation := range valErr.Violations {
		errors = append(errors, ValidationError{
			Field:   violation.GetFieldPath(),
			Message: violation.GetMessage(),
		})
	}

	return errors
}
