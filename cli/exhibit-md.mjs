#!/usr/bin/env node
// Entry point for `npx exhibit-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/exhibit-md/scripts/exhibit-md.mjs';

main();
