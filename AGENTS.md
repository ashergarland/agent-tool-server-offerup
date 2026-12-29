# Contributor guidance

Follow [CONTRIBUTING.md](CONTRIBUTING.md), the existing checks and the advisory
[capability specification](docs/capability-specification.md). This pilot adds no CI gate.

Before implementing an observable behavior change, propose the spec delta and concrete positive
and negative acceptance examples; identify the owner, relevant revisions and overlapping work,
and seek an owner decision on ambiguity. For a bug fix, capture the intended rule and failing
example first; leave disputed intent unresolved. Verify the examples and update affected docs in
the same PR. Record evidence, gaps, cross-repository owners and exact pins or migration impacts.
For no observable change, explain why and identify regression evidence. Do not treat source,
tests, or fixtures as approval or proof of live availability.
