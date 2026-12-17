(() => {
  const list = document.getElementById("courses");
  const courses = JSON.parse(document.getElementById("course-data").textContent);
  const classic = list.dataset.layout === "classic";
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  const themeColors = [
    ["おえかき", "#ec6ca7"],
    ["ボカロ", "#b28ae0"],
    ["コスプレ", "#5c84eb"],
    ["小説", "#f3a432"],
    ["動画", "#aa91e4"],
    ["MikuMikuDance", "#36b3a8"],
    ["MMD", "#36b3a8"],
    ["ゲーム実況", "#ea4a44"],
  ];

  function formatDate(start) {
    const date = new Date(start);
    const day = `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
    const minute = String(date.getMinutes()).padStart(2, "0");
    const time = `${date.getHours()}:${minute}～`;
    const status = date < new Date() ? " (終了)" : "";
    return `${day} (${weekdays[date.getDay()]}曜日) ${time}${status}`;
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  for (const course of courses) {
    const card = element("div");
    const date = element("div", "course_date");
    const offline = course.online === false;
    const title = element("div", "course_title", course.title + (offline ? "*" : ""));
    const description = element("div", "course_description");
    const dateText = formatDate(course.start);

    if (classic) {
      date.textContent = dateText;
    } else {
      card.style.borderTopColor =
        themeColors.find(([keyword]) => course.title.includes(keyword))?.[1] ?? "#ccc";
      date.append(element("i", "far fa-calendar-alt"), " " + dateText);
    }

    if (course.showPresenter !== false) {
      const presenter = element("span");
      if (classic) {
        presenter.textContent = "担当:" + course.presenter;
      } else {
        presenter.append(element("i", "fas fa-user"), " 担当: " + course.presenter);
      }
      description.append(presenter);
    }
    description.append(element("p", "", course.description));
    if (!classic && offline) {
      description.append(element("p", "offline", "*オンライン配信はありません。"));
    }

    card.append(date, title, description);
    list.append(card);
  }
})();
