import { readFile } from "node:fs/promises";
import { join } from "node:path";
import Markdoc from "@markdoc/markdoc";
import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { Heading, TableOfContents } from "@/src/components";
import {
  collectHeadings,
  markdownConfig,
  parseMarkdownWithChords,
} from "@/src/markdoc";
import Songbook from "./Songbook";

export const metadata: Metadata = {
  title: "Koledomat",
  description: "Vánoční roadshow se zpěvy a harmoniem",
  openGraph: {
    images: "https://i.ohlasy.info/i/7d40d245.jpg",
  },
};

export default async function KoledomatPage() {
  const source = await readFile(
    join(process.cwd(), "app", "koledomat", "koledomat.md"),
    "utf8",
  );
  const ast = parseMarkdownWithChords(source);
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
      <div className="breadcrumbs">
        <Link href="/">← zoul.cz</Link>
      </div>
      <Songbook>{renderedContent}</Songbook>
    </div>
  );
}
