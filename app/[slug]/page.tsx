import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import Markdoc from "@markdoc/markdoc";
import matter from "gray-matter";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import React from "react";
import { boolean, optional, record, string } from "typescript-json-decoder";
import { Heading, TableOfContents } from "@/src/components";
import { collectHeadings, markdownConfig } from "@/src/markdoc";
import { getFilesRecursively } from "@/src/utils";

type Params = {
  slug: string;
};

type Props = {
  params: Promise<Params>;
};

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const path = postPathForSlug(slug);
  if (!existsSync(path)) {
    notFound();
  }
  const source = await readFile(path, "utf-8");
  const ast = Markdoc.parse(source);
  const content = Markdoc.transform(ast, markdownConfig);
  const headings = collectHeadings(content);
  const renderedContent = Markdoc.renderers.react(content, React, {
    components: {
      TableOfContents: TableOfContents(headings),
      Heading,
      Link,
    },
  });
  return (
    <div>
      {slug !== "index" && (
        <div className="breadcrumbs">
          <Link href="/">← zoul.cz</Link>
        </div>
      )}
      {renderedContent}
    </div>
  );
}

//
// Data Generation
//

export async function generateStaticParams(): Promise<Params[]> {
  const toSlug = (path: string) =>
    path
      // Strip everything up to last path separator including
      .replace(/^.*[\\/]/, "")
      // Strip file suffix
      .replace(/\.md$/, "");
  const paths = await getFilesRecursively("content");
  return (
    paths
      .map(toSlug)
      // `index` is served by the home page (`/`), so don't emit `/index/` too
      .filter((slug) => slug !== "index")
      .map((slug) => ({ slug }))
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const path = postPathForSlug(slug);
  if (!existsSync(path)) {
    notFound();
  }
  const source = await readFile(path, "utf-8");
  const { data } = matter(source);
  const { title, image, description } = decodeFrontmatter(data);
  return {
    title,
    description,
    openGraph: {
      title,
      images: image,
    },
  };
}

//
// Helpers
//

const postPathForSlug = (slug: string) =>
  join(process.cwd(), "content", `${slug}.md`);

const decodeFrontmatter = record({
  title: string,
  description: optional(string),
  image: optional(string),
  songbookmode: optional(boolean),
});
