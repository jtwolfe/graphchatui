# Dependency and privacy review

The application imports React, React DOM, @xyflow/react and lucide-react. The locked non-development dependency set has MIT, ISC and BSD-3-Clause metadata. The build copies upstream license texts for those packages into dist/THIRD-PARTY.txt, including the icon package's bundled notices. Preserve this file with the static site. Recheck package metadata and notices whenever updating the lockfile. Development tooling has additional licenses and is excluded from that file.

The checked-in scene is original SVG. Application assets are bundled locally. The interface uses no API endpoints, persistent browser storage or analytics. External documentation and React Flow attribution links can navigate away when followed. A host may separately log HTTP requests.

The source review covered the base snapshot and proposed files for recognizable credential patterns, network calls and sensitive sample content. This is not a comprehensive historical secret scan. Before changing visibility review repository history, issues, workflows, logs and hosting configuration. Keep credentials out of client code, including Vite variables.

Project licensing remains an owner decision independent of upstream notices.
