import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const POSTS_DIR = path.join(process.cwd(), 'content/posts');
const VALID_CATEGORIES = [
  'tavern-history',
  'queens-culture',
  'bar-trends',
  'community',
  'events',
  'behind-the-bar',
];

interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  file: string;
}

function validatePost(filePath: string): ValidationResult {
  const fileName = path.basename(filePath);
  const result: ValidationResult = {
    valid: true,
    errors: [],
    warnings: [],
    file: fileName,
  };

  // Read file
  let fileContents: string;
  try {
    fileContents = fs.readFileSync(filePath, 'utf-8');
  } catch {
    result.valid = false;
    result.errors.push(`Cannot read file: ${filePath}`);
    return result;
  }

  // Parse frontmatter
  let data: Record<string, unknown>;
  let content: string;
  try {
    const parsed = matter(fileContents);
    data = parsed.data;
    content = parsed.content;
  } catch {
    result.valid = false;
    result.errors.push('Invalid frontmatter — cannot parse YAML');
    return result;
  }

  // Required fields
  const required = ['title', 'slug', 'date', 'excerpt', 'category', 'tags'];
  for (const field of required) {
    if (!data[field]) {
      result.valid = false;
      result.errors.push(`Missing required frontmatter field: ${field}`);
    }
  }

  // Slug validation
  if (data.slug) {
    const slug = data.slug as string;
    if (!/^[a-z0-9-]+$/.test(slug)) {
      result.valid = false;
      result.errors.push(`Slug contains invalid characters: "${slug}" (must be lowercase, hyphens, numbers only)`);
    }

    // Check uniqueness
    const allFiles = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.mdx') && f !== fileName);
    for (const other of allFiles) {
      const otherContent = fs.readFileSync(path.join(POSTS_DIR, other), 'utf-8');
      const otherData = matter(otherContent).data;
      if (otherData.slug === slug) {
        result.valid = false;
        result.errors.push(`Duplicate slug "${slug}" — already used by ${other}`);
      }
    }
  }

  // Category validation
  if (data.category && !VALID_CATEGORIES.includes(data.category as string)) {
    result.valid = false;
    result.errors.push(`Invalid category: "${data.category}" (must be one of: ${VALID_CATEGORIES.join(', ')})`);
  }

  // Tags validation
  if (data.tags && !Array.isArray(data.tags)) {
    result.valid = false;
    result.errors.push('Tags must be an array');
  }

  // Word count
  const words = content.trim().split(/\s+/).length;
  if (words < 400) {
    result.valid = false;
    result.errors.push(`Too short: ${words} words (minimum 400)`);
  }
  if (words < 800) {
    result.warnings.push(`Short post: ${words} words (recommended minimum 800)`);
  }
  if (words > 3000) {
    result.warnings.push(`Long post: ${words} words (recommended max 3000)`);
  }

  // Date format
  if (data.date) {
    const dateStr = data.date as string;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      result.valid = false;
      result.errors.push(`Invalid date format: "${dateStr}" (must be YYYY-MM-DD)`);
    }
  }

  return result;
}

function main() {
  const isLatest = process.argv.includes('--latest');
  const specificFile = process.argv.find((arg) => arg.endsWith('.mdx'));

  let files: string[];

  if (specificFile) {
    files = [specificFile];
  } else if (isLatest) {
    const allFiles = fs
      .readdirSync(POSTS_DIR)
      .filter((f) => f.endsWith('.mdx'))
      .sort()
      .reverse();
    if (allFiles.length === 0) {
      console.log('No posts found.');
      return;
    }
    files = [path.join(POSTS_DIR, allFiles[0])];
  } else {
    files = fs
      .readdirSync(POSTS_DIR)
      .filter((f) => f.endsWith('.mdx'))
      .map((f) => path.join(POSTS_DIR, f));
  }

  let allValid = true;
  for (const file of files) {
    const result = validatePost(file);
    if (!result.valid) allValid = false;

    console.log(`\n${result.valid ? 'PASS' : 'FAIL'}: ${result.file}`);
    for (const err of result.errors) {
      console.log(`  ERROR: ${err}`);
    }
    for (const warn of result.warnings) {
      console.log(`  WARN: ${warn}`);
    }
    if (result.valid && result.warnings.length === 0) {
      console.log('  All checks passed.');
    }
  }

  if (!allValid) {
    console.log('\nValidation failed.');
    process.exit(1);
  } else {
    console.log('\nAll posts valid.');
  }
}

main();
