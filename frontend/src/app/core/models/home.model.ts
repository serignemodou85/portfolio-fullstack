import { ProjectList } from './project.model';
import { ArticleList } from './article.model';
import { ExperienceItem } from './experience.model';
import { User } from './auth.model';
import { Testimonial } from './testimonial.model';

export type { Testimonial };

export interface GithubRepo {
  name: string;
  description: string;
  url: string;
  language: string;
  stars: number;
  forks: number;
  topics: string[];
  pushed_at: string;
}

export interface HomePayload {
  projects: ProjectList[];
  articles: ArticleList[];
  experiences: ExperienceItem[];
  testimonials: Testimonial[];
  skills_count: number;
  profile: User | null;
  github: { username: string; repos: GithubRepo[] };
}
