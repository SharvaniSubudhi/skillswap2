'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/skill-matching-suggestions.ts';
import '@/ai/flows/skill-test-generator.ts';
