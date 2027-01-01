import robots from "./robots";

describe("robots", () => {
  const rules = [robots().rules].flat();
  const ruleFor = (agent: string) =>
    rules.find((rule) => [rule.userAgent].flat().includes(agent));

  it("keeps bulk crawlers off game pages", () => {
    expect(ruleFor("GPTBot")?.disallow).toEqual(["/api/", "/game/"]);
  });

  it.each(["Googlebot", "Bingbot", "OAI-SearchBot", "PerplexityBot"])(
    "leaves %s on the general rule",
    (agent) => {
      expect(ruleFor(agent)).toBeUndefined();
      expect(ruleFor("*")?.disallow).toBe("/api/");
    },
  );
});
