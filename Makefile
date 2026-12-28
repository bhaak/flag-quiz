HOST ?=
DEST ?=
SSH_PORT ?= 22
PRUNE ?= 0
BUILD_DIR := _site
RSYNC ?= rsync

.PHONY: all build test package deploy serve clean

all: test build

build:
	python3 scripts/build.py

test:
	node --test tests/*.test.cjs

package: build
	rm -rf $(BUILD_DIR)
	mkdir -p $(BUILD_DIR)/icons
	cp index.html manifest.webmanifest sw.js $(BUILD_DIR)/
	cp icons/*.png $(BUILD_DIR)/icons/

deploy: package test
	@test -n "$(HOST)" || (echo "HOST fehlt, z.B. make deploy HOST=user@server DEST=/var/www/flag-quiz/"; exit 1)
	@test -n "$(DEST)" || (echo "DEST fehlt, z.B. make deploy HOST=user@server DEST=/var/www/flag-quiz/"; exit 1)
	$(RSYNC) -avz $(if $(filter 1,$(PRUNE)),--delete) -e "ssh -p $(SSH_PORT)" $(BUILD_DIR)/ $(HOST):$(DEST)

serve: package
	cd $(BUILD_DIR) && python3 -m http.server 8000

clean:
	rm -rf $(BUILD_DIR)
