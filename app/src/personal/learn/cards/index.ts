import type { LearnContent } from '../contract';
import { dayMasters, elements, pillars } from './basics';
import { sources } from './card';
import { meanings } from './meanings';
import { quizzes } from './quizzes';
import { reflections } from './reflections';
import { relations } from './relations';
import { states } from './states';
import { terms } from './terms';
import { topics } from './topics';

export const content: LearnContent = {
  sources,
  pillars,
  elements,
  dayMasters,
  terms,
  topics,
  meanings,
  states,
  relations,
  reflections,
  quizzes,
};
