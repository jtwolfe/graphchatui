# Memory and provenance

Each event is a source episode. A write carries an entity, property and string value. Within one run a fact is current from its source step until the next conflicting write to the same entity and property, exclusive. Equal values after case folding add unique source IDs and writers to the existing fact. Rewinding reconstructs earlier versions from the visible prefix. The shared notebook uses the same rules.

The inspector filters by writer, run and current or historical validity. Every whitespace-separated query term must match the entity, property or value by substring. Writer filtering is attribution within a shared run, not access control. Facts are inspectable rows with links to their source episodes. The verifier's retrieval uses the earlier active facts. Cost arithmetic runs locally. Listings, summaries and the closing message are scripted for this specific fixture.

The design draws on [Mem0's memory lifecycle](https://docs.mem0.ai/core-concepts/how-it-works), [Zep's context graph](https://help.getzep.com/graph-overview) and [Graphiti](https://help.getzep.com/graphiti/getting-started/overview). The demo implements its own small in-memory index. It does not integrate those products, extract facts from arbitrary text, perform embedding search or provide persistent identity.
