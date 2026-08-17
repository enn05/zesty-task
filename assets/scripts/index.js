const url = "https://www.content.one/-/gql/customer_reviews.json";

// GET DATA FROM URL
async function getData() {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`GET ${url} failed: ${response.status}`);
  }

  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Expected an array of reviews.");
  }
  return data;
}

// TRANSFORM DATA
function htmlToText(html) {
  if (typeof html !== "string" || html === "") return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent ?? "")
    .replace(/\u00ao/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function toTitleCase(text) {
  if (!text) return "";
  const minorWords = new Set([
    "a",
    "an",
    "the",
    "and",
    "but",
    "or",
    "for",
    "nor",
    "in",
    "on",
    "at",
    "by",
    "to",
    "from",
    "of",
    "with",
  ]);
  const words = text.toLowerCase().split(" ");

  const titleCasedWords = words.map((word, index) => {
    const isFirstWord = index === 0;
    const isLastWord = index === words.length - 1;

    if (isFirstWord || isLastWord || !minorWords.has(word)) {
      return word.charAt(0).toUpperCase() + word.slice(1);
    }
    return word;
  });
  return titleCasedWords.join(" ");
}

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

function filter(reviews) {
  return reviews.filter(
    (review) => review.review_website?.toLowerCase() !== "capterra",
  );
}

function truncate(text, max = 150, ellipsis = "...") {
  if (text.length <= max) return text;

  const slice = text.slice(0, max);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > max * 0.6 ? slice.slice(0, lastSpace) : slice;

  return cut.replace(/[\s,.;:!?—-]+$/, "") + ellipsis;
}

const container = document.querySelector("#reviews");

function renderSkeleton() {
  container.setAttribute("aria-busy", "true");

  const fragment = document.createDocumentFragment();
  for (let i = 0; i <= 5; i++) {
    const card = el("article", "card skeleton");
    card.append(
      el("div", "bone title"),
      el("div", "bone line-a"),
      el("div", "bone line-b"),
      el("div", "bone line-c"),
      el("div", "bone foot"),
    );
    fragment.append(card);
  }
  container.replaceChildren(fragment);
}

function renderRating(stars) {
  const wrap = el("div", "rating");
  wrap.setAttribute("role", "img");
  wrap.setAttribute("aria-label", `Rated ${stars} out of 5`);

  const track = el("div", "rating-track");
  for (let i = 1; i <= 5; i += 1) {
    track.append(el("i", i <= stars ? "on" : ""));
  }
  wrap.append(track, el("span", "rating-value", `${stars}.0`));
  return wrap;
}

function renderCard(review) {
  const card = el("article", "card");

  const top = el("div", "card-top");
  if (review.stars !== null) top.append(renderRating(review.stars));
  if (review.source) top.append(el("span", "source", review.source));
  if (top.childElementCount) card.append(top);

  if (review.title) card.append(el("h2", "card-title", review.title));
  card.append(el("p", "card-quote", review.snippet));

  const foot = el("div", "card-foot");
  foot.append(el("span", "author", review.author));
  if (review.role) foot.append(el("span", "role", review.role));
  card.append(foot);

  return card;
}

function renderStatus({ heading, message, onRetry }) {
  container.setAttribute("aria-busy", "false");

  const box = el("div", "status");
  box.append(el("h2", null, heading), el("p", null, message));

  if (onRetry) {
    const button = el("button", null, "Try again");
    button.type = "button";
    button.addEventListener("click", onRetry);
    box.append(button);
  }
  container.replaceChildren(box);
}

function setReview(raw) {
  return raw
    .map((review) => {
      const rawTitle = review.title ?? review.meta_title ?? "";
      const stars = Number.parseInt(review.stars, 10);

      return {
        title: toTitleCase(rawTitle),
        snippet: truncate(htmlToText(review.quote)),
        author: review.name?.trim() || "Verified reviewer",
        role: review.work_title?.trim() || "",
        source: review.review_website?.trim() || "",
        stars: Number.isFinite(stars) && stars > 0 ? Math.min(stars, 5) : null,
      };
    })
    .filter((review) => review.snippet.length > 0);
}

async function renderReviews() {
  renderSkeleton();
  try {
    container.setAttribute("aria-busy", "true");

    const reviews = setReview(await getData());
    console.log("reviews", reviews);
    const filteredReviews = filter(reviews);

    console.log("filteredReviews", filteredReviews);
    if (filteredReviews.length === 0) {
      renderStatus({
        heading: "No reviews to show",
        message:
          "Nothing matched the current filter. Check back once new reviews are posted.",
      });
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const review of filteredReviews) fragment.append(renderCard(review));
    container.replaceChildren(fragment);
  } catch (error) {
    console.log(error);
    renderStatus({
      // generic message for the visitor
      heading: "Couldn't load reviews",
      message:
        "The reviews service didn't respond. Check your connection and try again.",
      onRetry: renderReviews,
    });
  }
}

renderReviews();
