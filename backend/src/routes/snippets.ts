import { Router } from "express";
import { z } from "zod";
import type { CodeSnippet } from "../models/CodeSnippet.js";
import { randomUUID } from "node:crypto";

const router = Router();

// Simple in-memory store for now
const snippets: CodeSnippet[] = [];

const createSnippetSchema = z.object({
  projectName: z.string().min(1, "Project name is required").max(200),
  code: z.string().min(1, "Code is required").max(10000),
});

router.post("/", (req, res) => {
  const parse = createSnippetSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({ errors: parse.error.flatten() });
  }

  const { projectName, code } = parse.data;
  const snippet: CodeSnippet = {
    id: randomUUID(),
    projectName,
    code,
    createdAt: new Date().toISOString(),
  };
  snippets.push(snippet);
  return res.status(201).json(snippet);
});

router.get("/", (_req, res) => {
  res.json(snippets);
});

export default router;
