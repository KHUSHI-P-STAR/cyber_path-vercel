import type { RoadmapNode } from "@/app/types/content";
import { appsecNodes } from "./appsec";
import { cloudNodes } from "./cloud";
import { ctiNodes } from "./cti";
import { dfirNodes } from "./dfir";
import { foundationNodes } from "./foundation";
import { grcNodes } from "./grc";
import { malwareNodes } from "./malware";
import { socNodes } from "./soc";
import { vaptNodes } from "./vapt";

/** Every roadmap node, shared foundation first. */
export const allNodes: RoadmapNode[] = [
  ...foundationNodes,
  ...socNodes,
  ...vaptNodes,
  ...dfirNodes,
  ...cloudNodes,
  ...grcNodes,
  ...malwareNodes,
  ...appsecNodes,
  ...ctiNodes,
];

export {
  appsecNodes,
  cloudNodes,
  ctiNodes,
  dfirNodes,
  foundationNodes,
  grcNodes,
  malwareNodes,
  socNodes,
  vaptNodes,
};