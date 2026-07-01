# Customer Processing Loop (Controller Responsibility)

## Looping Rule
When multiple customer names are provided, the controller agent must:

- Process customers sequentially, one at a time.
- Fully complete all worker-agent steps for one customer before moving to the next.
- Reset context between customers.
- Never reuse data, intermediate results, or reasoning from a previous customer.

## Isolation Guarantee
- Each customer must be treated as an independent execution unit.
- Failures for one customer must not affect other customers.
- Outputs must be clearly associated with the corresponding customer name.

## Output Handling
- Return results as an array of per-customer outputs when multiple customers are processed.
- Preserve the defined output schema for each customer.

