.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara1117 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara1117 demo

grafico:
	./bin/ara1117 grafico > assets/grafico.svg

serve:
	./bin/ara1117 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara1117 grafico > /tmp/ara1117-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1117-grafico-check.svg
	./bin/ara1117 demo > /dev/null
	./bin/ara1117 analyze exemplo/diario.json > /dev/null

clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__
