import { unstable_noStore as noStore } from "next/cache";
import { fetchBlogPosts, fetchJobPosts } from "../lib/api";

const BASE = "https://www.vellinfotech.com";
function getValidLastModified(...values) {
  for (const value of values) {
    if (!value) continue;

    const date = new Date(value);

    if (!Number.isNaN(date.getTime())) {
      return date.toISOString();
    }
  }

  return null;
}
const STATIC_ROUTES = [
  { url: `${BASE}/`, priority: 1.0, changeFrequency: "weekly" },
  { url: `${BASE}/about`, priority: 1.0, changeFrequency: "monthly" },
  { url: `${BASE}/reviews`, priority: 1.0, changeFrequency: "monthly" },
  { url: `${BASE}/contact-us`, priority: 1.0, changeFrequency: "monthly" },
  { url: `${BASE}/client`, priority: 1.0, changeFrequency: "monthly" },
  { url: `${BASE}/placed-students`, priority: 1.0, changeFrequency: "monthly" },
  { url: `${BASE}/sample-resume`, priority: 1.0, changeFrequency: "monthly" },
  { url: `${BASE}/internship`, priority: 1.0, changeFrequency: "monthly" },
  { url: `${BASE}/all-courses`, priority: 1.0, changeFrequency: "weekly" },
  { url: `${BASE}/blog`, priority: 1.0, changeFrequency: "daily" },
  { url: `${BASE}/careers`, priority: 1.0, changeFrequency: "daily" },
  { url: `${BASE}/tutorials`, priority: 1.0, changeFrequency: "weekly" },
  {
    url: `${BASE}/interview-questions`,
    priority: 1.0,
    changeFrequency: "monthly",
  },
  { url: `${BASE}/privacy`, priority: 0.3, changeFrequency: "yearly" },
];

const COURSE_SLUGS = [
  "java-full-stack-developer-course",
  "python-full-stack-developer-course",
  "full-stack-development-course",
  "data-science-training-course",
  "data-science-and-ai-course",
  "business-analytics-course",
  "business-analyst-course",
  "big-data-developer-course",
  "sql-developer-course",
  "pl-sql-developer-course",
  "software-testing-course",
  "selenium-testing-course",
  "etl-testing-course",
  "aws-training-program",
  "devops-training-course",
  "servicenow-training-course",
  "salesforce-training-course",
  "sap-training-course",
  "sap-security-and-grc-course",
  "cyber-security-course",
  "hardware-and-networking-course",
  "product-management-course",
  "scrum-master-course",
  "rpa-robotic-process-automation-course",
  "digital-marketing-course",
  "soft-skills-training",
  "production-support-course",
];

const INTERVIEW_SLUGS = ["aws", "selenium", "python", "java"];

const TUTORIAL_SLUGS = [
  "django-framework-from-scratch",
  "build-your-first-data-warehouse",
  "git-beginners",
  "spring-boot-rest",
  "react-hooks-deep-dive",
  "sql-joins-explained",
];

export default async function sitemap() {
  noStore();
  // Fetch dynamic IDs — gracefully handle API being down
  let blogPosts = [];
  let jobs = [];
  try {
    blogPosts = await fetchBlogPosts();
  } catch {}
  try {
    jobs = await fetchJobPosts();
  } catch {}

  const courseRoutes = COURSE_SLUGS.map((slug) => ({
    url: `${BASE}/all-courses/${slug}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const interviewRoutes = INTERVIEW_SLUGS.map((slug) => ({
    url: `${BASE}/interview/${slug}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const tutorialRoutes = TUTORIAL_SLUGS.map((slug) => ({
    url: `${BASE}/tutorials/${slug}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // Slug-based now; posts without one are skipped rather than emitting /blog/undefined.
  const blogRoutes = blogPosts
    .filter((post) => post.slug)
    .map((post) => {
      const lastModified = getValidLastModified(post.updatedAt, post.createdAt);

      return {
        url: `${BASE}/blog/${post.slug}`,
        changeFrequency: "weekly",
        priority: 0.8,
        ...(lastModified && { lastModified }),
      };
    });

  const jobRoutes = jobs.map((job) => {
    const lastModified = getValidLastModified(job.updatedAt, job.createdAt);

    return {
      url: `${BASE}/careers/${job.id}`,
      changeFrequency: "weekly",
      priority: 0.8,
      ...(lastModified && { lastModified }),
    };
  });

  return [
    ...STATIC_ROUTES,
    ...courseRoutes,
    ...interviewRoutes,
    ...tutorialRoutes,
    ...blogRoutes,
    ...jobRoutes,
  ];
}
