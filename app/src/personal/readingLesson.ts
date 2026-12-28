export type LessonTopic = { label: string; explanation: string; example: string };
export type ReadingLesson = {
  title: string;
  topics: LessonTopic[];
  quiz?: {
    question: string;
    choices: [string, string];
    answer: 0 | 1;
    why: string;
  };
};
