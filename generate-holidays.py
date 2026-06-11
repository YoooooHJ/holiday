import json
import urllib.request

KO = {
    "New Year's Day": "신정",
    "Lunar New Year": "설날",
    "Independence Movement Day": "삼일절",
    "Labour Day": "근로자의 날",
    "Children's Day": "어린이날",
    "Buddha's Birthday": "부처님오신날",
    "Local Election Day": "지방선거일",
    "Presidential Election Day": "대통령선거일",
    "Memorial Day": "현충일",
    "Constitution Day": "제헌절",
    "Liberation Day": "광복절",
    "Chuseok": "추석",
    "National Foundation Day": "개천절",
    "Hangul Day": "한글날",
    "Christmas Day": "성탄절",
    "Substitute Holiday": None,
}
SKIP = {"근로자의 날", "제헌절"}

FIXED_HOLIDAY_DATES = {
    "신정": (1, 1),
    "삼일절": (3, 1),
    "어린이날": (5, 5),
    "현충일": (6, 6),
    "광복절": (8, 15),
    "개천절": (10, 3),
    "한글날": (10, 9),
    "성탄절": (12, 25),
}

LUNAR_HOLIDAYS = {"설날", "추석", "부처님오신날"}


def format_holiday_name(name, date_str, substitute_for=None):
    if substitute_for:
        return f"{substitute_for}(대체공휴일)"
    if name in FIXED_HOLIDAY_DATES:
        month, day = map(int, date_str[5:].split("-"))
        fixed = FIXED_HOLIDAY_DATES[name]
        if (month, day) != fixed:
            return f"{name}(대체공휴일)"
    return name


def resolve_substitute_context(year_items):
    """Substitute Holiday 항목을 직전 공휴일 이름과 연결."""
    context = {}
    sorted_items = sorted(year_items, key=lambda item: item["date"])

    for index, item in enumerate(sorted_items):
        if item["name"] != "Substitute Holiday":
            continue

        for prev in reversed(sorted_items[:index]):
            prev_name = prev.get("resolved_name") or KO.get(prev["name"])
            if prev_name and prev_name not in SKIP:
                context[item["date"]] = prev_name
                break

    return context


holidays = []
for year in range(2024, 2032):
    url = f"https://date.nager.at/api/v3/PublicHolidays/{year}/KR"
    with urllib.request.urlopen(url, timeout=15) as response:
        data = json.loads(response.read().decode())

    substitute_context = resolve_substitute_context(data)

    for item in data:
        raw_name = item["name"]
        base_name = KO.get(raw_name)

        if raw_name == "Substitute Holiday":
            substitute_for = substitute_context.get(item["date"])
            if not substitute_for:
                continue
            display_name = format_holiday_name(substitute_for, item["date"], substitute_for)
        else:
            if not base_name or base_name in SKIP:
                continue
            display_name = format_holiday_name(base_name, item["date"])

        holidays.append({
            "date": item["date"],
            "name": display_name,
            "isSubstitute": "(대체공휴일)" in display_name,
        })

holidays.sort(key=lambda item: item["date"])

output = "const KOREAN_HOLIDAYS = " + json.dumps(holidays, ensure_ascii=False, indent=2) + ";\n"
with open("holidays-data.js", "w", encoding="utf-8") as file:
    file.write(output)

substitute_count = sum(1 for item in holidays if item["isSubstitute"])
print(f"Generated {len(holidays)} holidays ({substitute_count} substitutes)")
