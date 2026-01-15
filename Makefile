.PHONY: all setup proto-setup proto-gen proto-lint server client dev clean

# Default target
all: setup proto-gen

# === Setup ===

setup: proto-setup server-setup client-setup

proto-setup:
	@echo "Installing buf CLI..."
	@command -v buf >/dev/null 2>&1 || (curl -sSL https://github.com/bufbuild/buf/releases/latest/download/buf-$(shell uname -s)-$(shell uname -m) -o /usr/local/bin/buf && chmod +x /usr/local/bin/buf)
	@echo "Updating buf dependencies..."
	cd proto && buf dep update

server-setup:
	@echo "Setting up Go server..."
	cd server && go mod download

client-setup:
	@echo "Setting up React client..."
	cd client && npm install

# === Proto Generation ===

proto-gen:
	@echo "Generating code from proto files..."
	cd proto && buf generate
	@echo "Done! Generated:"
	@echo "  - Go types in server/internal/gen/"
	@echo "  - TypeScript types in client/src/gen/"

proto-lint:
	@echo "Linting proto files..."
	cd proto && buf lint

proto-breaking:
	@echo "Checking for breaking changes..."
	cd proto && buf breaking --against '.git#branch=main'

proto-clean:
	@echo "Cleaning generated files..."
	rm -rf server/internal/gen/*
	rm -rf client/src/gen/*

# === Development ===

server:
	@echo "Starting Go server on :8080..."
	cd server && go run ./cmd/api

client:
	@echo "Starting React dev server on :5173..."
	cd client && npm run dev

# Run both in parallel (requires GNU Make)
dev:
	@echo "Starting development servers..."
	@make -j2 server client

# === Build ===

build-server:
	@echo "Building Go server..."
	cd server && go build -o bin/api ./cmd/api

build-client:
	@echo "Building React client..."
	cd client && npm run build

build: build-server build-client

# === Clean ===

clean: proto-clean
	rm -rf server/bin
	rm -rf client/dist
	rm -rf client/node_modules

# === Help ===

help:
	@echo "Proto-Form Example CRM"
	@echo ""
	@echo "Usage:"
	@echo "  make setup       - Install all dependencies"
	@echo "  make proto-gen   - Generate Go and TypeScript from proto"
	@echo "  make proto-lint  - Lint proto files"
	@echo "  make dev         - Run server and client in parallel"
	@echo "  make server      - Run Go server only"
	@echo "  make client      - Run React client only"
	@echo "  make build       - Build for production"
	@echo "  make clean       - Clean all generated/built files"
