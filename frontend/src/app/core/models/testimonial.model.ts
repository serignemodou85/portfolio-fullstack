export interface Testimonial {
  id: number;
  author_name: string;
  author_role: string;
  company: string;
  content: string;
  avatar: string | null;
  linkedin_url: string;
  is_published: boolean;
  is_archived?: boolean;
  order: number;
  created_at: string;
}
