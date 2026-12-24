import { ProjectList } from './project.model';
import { ArticleList } from './article.model';
import { ExperienceItem } from './experience.model';
import { User } from './auth.model';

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

export interface Testimonial {
  id: number;
  author_name: string;
  author_role: string;
  company: string;
  content: string;
  avatar: string | null;
  linkedin_url: string;
  is_published: boolean;
  order: number;
  created_at: string;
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
