PROJECT_ID := saidaijimachidukuri-lp-v2
REGION := asia-northeast1
FUNCTION_NAME := backend-functions

.PHONY: \
	hp-dev web-dev backend-dev \
	hp-build web-build backend-build build \
	hp-lint web-lint backend-lint lint \
	hp-test web-test backend-test test \
	hp-deploy web-deploy backend-deploy firestore-deploy deploy-to-prod

# ==============================================================================
# Local Development
# ==============================================================================
hp-dev:
	npm --prefix hp run dev

web-dev:
	npm --prefix web run dev

backend-dev:
	cd backend && go run ./cmd/main.go

# ==============================================================================
# Build
# ==============================================================================
hp-build:
	ASTRO_TELEMETRY_DISABLED=1 npm --prefix hp run build

web-build:
	npm --prefix web run build

backend-build:
	cd backend && go build -o bin/server ./cmd/main.go

build: hp-build web-build backend-build

# ==============================================================================
# Lint (Lightweight skeletons for subsequent agents to expand)
# ==============================================================================
hp-lint:
	npm --prefix hp run lint

web-lint:
	npm --prefix web run lint

backend-lint:
	cd backend && go vet ./...

lint: hp-lint web-lint backend-lint

# ==============================================================================
# Unit Test Skeletons (For subsequent agents to expand)
# ==============================================================================
hp-test:
	npm --prefix hp run test

web-test:
	npm --prefix web run test

backend-test:
	cd backend && go test ./...

test: hp-test web-test backend-test

# ==============================================================================
# Deploy
# ==============================================================================
firestore-deploy:
	firebase deploy --only firestore

backend-deploy:
	gcloud functions deploy $(FUNCTION_NAME) \
		--gen2 \
		--runtime=go127 \
		--region=$(REGION) \
		--source=backend \
		--entry-point=Handler \
		--trigger-http \
		--allow-unauthenticated \
		--project=$(PROJECT_ID)
	gcloud run services add-iam-policy-binding $(FUNCTION_NAME) \
		--region=$(REGION) \
		--member=allUsers \
		--role=roles/run.invoker \
		--project=$(PROJECT_ID)

web-deploy: web-build
	firebase deploy --only hosting:web || true

hp-deploy: hp-build
	firebase deploy --only hosting:hp || true

deploy-to-prod: firestore-deploy backend-deploy web-deploy hp-deploy
