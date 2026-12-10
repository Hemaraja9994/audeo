/** The two Praxis Series books and where to buy them. */
export type Book = {
  key: "slp" | "aud";
  title: string;
  subtitle: string;
  cover: string;
  isbn: string;
  kindle: string;
  paperback: string;
  site: string;
};

export const BOOKS: Record<Book["key"], Book> = {
  slp: {
    key: "slp",
    title: "Praxis in Speech-Language Pathology",
    subtitle: "An MCQ Question Bank for BASLP Entrance and Job-Entry Examinations",
    cover: "/books/praxis-slp-cover.jpg",
    isbn: "979-8-150756-39-7",
    kindle: "https://www.amazon.in/dp/B0HVFLSWKP",
    paperback: "https://www.amazon.com/dp/B0HVFBFXJK",
    site: "https://praxis-slp.vercel.app/",
  },
  aud: {
    key: "aud",
    title: "Praxis in Audiology",
    subtitle: "An MCQ Question Bank for Entrance and Recruitment Examinations",
    cover: "/books/praxis-audiology-cover.jpg",
    isbn: "979-8-150615-70-0",
    kindle: "https://www.amazon.in/dp/B0HVDDJZG2",
    paperback: "https://www.amazon.com/dp/B0HVDLXSVR",
    site: "https://audeo.praxis-series.workers.dev/",
  },
};
