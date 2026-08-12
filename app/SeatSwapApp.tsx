"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import SeatZonePicker, { type SeatTarget } from "./SeatZonePicker";

type RecordType = "swap" | "sell" | "buy";

type SeatRecord = {
  id: string;
  type: RecordType;
  fromArea: string;
  toArea: string;
  fromSeat: string;
  toSeat: string;
  price: string;
  extra: string;
  contactMasked: string;
  group: string;
  note: string;
  artist: string;
  session: string;
  status: string;
  createdAt: number;
  demo?: boolean;
};

type FormState = {
  type: RecordType;
  fromArea: string;
  toArea: string;
  fromSeat: string;
  toSeat: string;
  price: string;
  extra: string;
  contact: string;
  group: string;
  note: string;
};

type ManagementNotice = { id: string; code: string };

const MANAGEMENT_CODES_KEY = "huanhuan-management-codes";

type SessionInfo = {
  id: string;
  date: string;
  day: string;
  time: string;
  value: string;
  ended?: boolean;
};

type EventInfo = {
  id: string;
  groups: string[];
  artist: string;
  shortName: string;
  city: string;
  venue: string;
  address: string;
  summary: string;
  sourceUrl: string;
  sourceLabel: string;
  tone: string;
  sessions: SessionInfo[];
  venueImage?: string;
  posterImage?: string;
  venueSourceUrl?: string;
};

const events: EventInfo[] = [
  {
    id: "tnt-shanghai",
    groups: ["tnt"],
    artist: "时代少年团「加冠礼」",
    shortName: "加冠礼 · 上海",
    city: "上海",
    venue: "上海体育场",
    address: "上海市徐汇区天钥桥路 666 号",
    summary: "收官站四场连开，全部场次 19:00 开演。",
    sourceUrl: "https://gaj.sh.gov.cn/shga/wzXxfbGj/detail?pa=f41aa3d5accbfad14fcbf784730c1c7f0c16683653e0ed4cbafab57e71999fb8070644e897b4c4638998e2e8810cb809f89cd8d0bb43e938",
    sourceLabel: "上海警方演出提示",
    tone: "blue",
    sessions: [
      { id: "tnt-0802", date: "8月2日", day: "周日", time: "19:00", value: "8月2日 · 周日 19:00", ended: true },
      { id: "tnt-0803", date: "8月3日", day: "周一", time: "19:00", value: "8月3日 · 周一 19:00", ended: true },
      { id: "tnt-0805", date: "8月5日", day: "周三", time: "19:00", value: "8月5日 · 周三 19:00", ended: true },
      { id: "tnt-0806", date: "8月6日", day: "周四", time: "19:00", value: "8月6日 · 周四 19:00", ended: true },
    ],
  },
  {
    id: "roy-changsha",
    groups: ["tfboys"],
    artist: "王源「宇宙超级无敌大大狂欢」",
    shortName: "王源 · 长沙",
    city: "长沙",
    venue: "长沙贺龙体育场",
    address: "长沙市天心区芙蓉中路二段 188 号",
    summary: "长沙站单场，19:30 开演。",
    sourceUrl: "https://weibo.com/6353282636/R89ZLznXr",
    sourceLabel: "王源工作室官宣",
    tone: "green",
    sessions: [
      { id: "roy-0808", date: "8月8日", day: "周六", time: "19:30", value: "8月8日 · 周六 19:30", ended: true },
    ],
  },
  {
    id: "quadrant-qingdao",
    groups: ["fourth"],
    artist: "TF家族四代「第肆象限」",
    shortName: "第肆象限 · 青岛",
    city: "青岛",
    venue: "青岛市民健身中心体育场",
    address: "青岛市城阳区火炬路",
    summary: "四场均在同一场馆，全部场次 18:30 开演。",
    sourceUrl: "https://www.qdxin.cn/wangwen/2026/390336.html",
    sourceLabel: "演出公开信息",
    venueSourceUrl: "https://deco.cscec.com/deco/xwzx/jtkx/201810/2890501.html",
    venueImage: "/venue-qingdao.png",
    posterImage: "/event-quadrant.jpg",
    tone: "rose",
    sessions: [
      { id: "quadrant-0813", date: "8月13日", day: "周四", time: "18:30", value: "8月13日 · 周四 18:30" },
      { id: "quadrant-0814", date: "8月14日", day: "周五", time: "18:30", value: "8月14日 · 周五 18:30" },
      { id: "quadrant-0816", date: "8月16日", day: "周日", time: "18:30", value: "8月16日 · 周日 18:30" },
      { id: "quadrant-0817", date: "8月17日", day: "周一", time: "18:30", value: "8月17日 · 周一 18:30" },
    ],
  },
  {
    id: "karry-guangzhou",
    groups: ["tfboys"],
    artist: "王俊凯「当·潮汐漫溢」",
    shortName: "王俊凯 · 广州",
    city: "广州",
    venue: "宝能广州国际体育演艺中心",
    address: "广州市黄埔区开创大道 2666 号",
    summary: "广州站连开两场，四面台演出。",
    sourceUrl: "https://www.sina.cn/news/detail/5321396762706585.html",
    sourceLabel: "广州站官宣报道",
    tone: "aqua",
    sessions: [
      { id: "karry-0815", date: "8月15日", day: "周六", time: "19:00", value: "8月15日 · 周六 19:00" },
      { id: "karry-0816", date: "8月16日", day: "周日", time: "19:00", value: "8月16日 · 周日 19:00" },
    ],
  },
  {
    id: "tmea-macao",
    groups: ["tfboys", "third"],
    artist: "王源 / TOP登陆少年 / 张峻豪 · 第七届 TMEA",
    shortName: "第七届 TMEA · 澳门",
    city: "澳门",
    venue: "澳门银河综艺馆",
    address: "澳门路氹 · 银河国际会议中心",
    summary: "TF 家族跨代同场，王源、TOP 登陆少年与张峻豪参与，18:00 开演。",
    sourceUrl: "https://gmicc.com/cn/offers/entertainment/7th-tencent-music-entertainment-awards-tmea/",
    sourceLabel: "澳门银河官方活动页",
    tone: "gold",
    sessions: [
      { id: "tmea-0816", date: "8月16日", day: "周日", time: "18:00", value: "8月16日 · 周日 18:00" },
    ],
  },
  {
    id: "roy-nanjing",
    groups: ["tfboys"],
    artist: "王源「宇宙超级无敌大大狂欢」",
    shortName: "王源 · 南京",
    city: "南京",
    venue: "南京奥体中心体育场",
    address: "南京市建邺区江东中路 222 号",
    summary: "南京站连开两场，全部场次 19:00 开演。",
    sourceUrl: "https://www.sina.cn/news/detail/5323078910609900.html",
    sourceLabel: "南京站公开信息",
    tone: "violet",
    sessions: [
      { id: "roy-0822", date: "8月22日", day: "周六", time: "19:00", value: "8月22日 · 周六 19:00" },
      { id: "roy-0823", date: "8月23日", day: "周日", time: "19:00", value: "8月23日 · 周日 19:00" },
    ],
  },
];

const familyTabs = [
  { id: "all", label: "全部演出" },
  { id: "tfboys", label: "TFBOYS成员" },
  { id: "tnt", label: "时代少年团" },
  { id: "third", label: "登陆 / TF_ING" },
  { id: "fourth", label: "TF四代" },
  { id: "fifth", label: "TF五代" },
  { id: "september", label: "9月" },
] as const;

const filters: Array<{ value: "all" | RecordType; label: string }> = [
  { value: "all", label: "全部" },
  { value: "swap", label: "换座" },
  { value: "sell", label: "出票" },
  { value: "buy", label: "收票" },
];

const typeCopy = {
  swap: { label: "换座", action: "想换到", from: "我在这里", tone: "lilac" },
  sell: { label: "出票", action: "诚意转出", from: "座位区域", tone: "amber" },
  buy: { label: "收票", action: "期望区域", from: "求购", tone: "mint" },
} as const;

const emptyForm: FormState = { type: "swap", fromArea: "", toArea: "", fromSeat: "", toSeat: "", price: "", extra: "", contact: "", group: "", note: "" };

function relativeTime(timestamp: number) {
  const minutes = Math.max(1, Math.floor((Date.now() - timestamp) / 60000));
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  return `${Math.floor(hours / 24)} 天前`;
}

function isMatch(record: SeatRecord, records: SeatRecord[]) {
  if (record.type !== "swap") return false;
  const from = record.fromArea.toLowerCase();
  const to = record.toArea.toLowerCase();
  return records.some((candidate) => candidate.id !== record.id && candidate.type === "swap" && candidate.fromArea.toLowerCase().includes(to) && candidate.toArea.toLowerCase().includes(from));
}

export default function SeatSwapApp() {
  const [records, setRecords] = useState<SeatRecord[]>([]);
  const [familyId, setFamilyId] = useState("all");
  const [eventId, setEventId] = useState("quadrant-qingdao");
  const [sessionId, setSessionId] = useState("all");
  const [publishSessionId, setPublishSessionId] = useState("quadrant-0813");
  const [filter, setFilter] = useState<"all" | RecordType>("all");
  const [loading, setLoading] = useState(true);
  const [demo, setDemo] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [activeSeatTarget, setActiveSeatTarget] = useState<SeatTarget>("fromArea");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [managementCodes, setManagementCodes] = useState<Record<string, string>>({});
  const [managementNotice, setManagementNotice] = useState<ManagementNotice | null>(null);
  const [managerOpen, setManagerOpen] = useState(false);
  const [managedRecordId, setManagedRecordId] = useState("");
  const [managementCodeInput, setManagementCodeInput] = useState("");
  const [managing, setManaging] = useState(false);
  const publishButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const lastDialogTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/records", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("load failed");
        return response.json();
      })
      .then((payload) => {
        if (!active) return;
        setRecords(payload.records ?? []);
        setDemo(Boolean(payload.demo));
      })
      .catch(() => setMessage("信息暂时没有加载出来，请稍后刷新"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(""), 3200);
    return () => window.clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(MANAGEMENT_CODES_KEY) ?? "{}");
      if (saved && typeof saved === "object") setManagementCodes(saved);
    } catch {
      window.localStorage.removeItem(MANAGEMENT_CODES_KEY);
    }
  }, []);

  useEffect(() => {
    const sheet = dialogRef.current;
    const modalOpen = open || managerOpen || Boolean(managementNotice);
    if (!modalOpen || !sheet) return;
    const overlay = sheet.parentElement;
    const siblings = Array.from(overlay?.parentElement?.children ?? [])
      .filter((element): element is HTMLElement => element instanceof HTMLElement && element !== overlay);
    const previousInert = siblings.map((element) => [element, element.inert] as const);
    siblings.forEach((element) => { element.inert = true; });

    const focusableSelector = "button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex='-1'])";
    const focusables = () => Array.from(sheet.querySelectorAll<HTMLElement>(focusableSelector)).filter((element) => !element.closest("[inert]"));
    focusables()[0]?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        if (managementNotice) setManagementNotice(null);
        else if (managerOpen) setManagerOpen(false);
        else setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousInert.forEach(([element, inert]) => { element.inert = inert; });
      (lastDialogTriggerRef.current ?? publishButtonRef.current)?.focus();
    };
  }, [open, managerOpen, managementNotice]);

  const filteredEvents = familyId === "all"
    ? events
    : events.filter((item) => item.groups.includes(familyId));
  const noEvents = filteredEvents.length === 0;
  const activeEvent = events.find((item) => item.id === eventId) ?? events[2];
  const activeSession = activeEvent.sessions.find((item) => item.id === sessionId);
  const publishableSessions = activeEvent.sessions.filter((item) => !item.ended);

  const visible = useMemo(() => {
    if (noEvents) return [];
    return records.filter((record) =>
      record.status !== "已完成" &&
      record.artist === activeEvent.artist &&
      (sessionId === "all" || record.session === activeSession?.value) &&
      (filter === "all" || record.type === filter),
    );
  }, [records, noEvents, activeEvent.artist, sessionId, activeSession?.value, filter]);

  const matchedCount = visible.filter((record) => isMatch(record, records)).length;

  function chooseFamily(nextFamilyId: string) {
    setFamilyId(nextFamilyId);
    setSessionId("all");
    const nextEvent = nextFamilyId === "all" ? activeEvent : events.find((item) => item.groups.includes(nextFamilyId));
    if (nextEvent) {
      setEventId(nextEvent.id);
      setForm((current) => ({ ...current, fromArea: "", toArea: "", fromSeat: "", toSeat: "" }));
      setActiveSeatTarget("fromArea");
      const firstOpen = nextEvent.sessions.find((item) => !item.ended);
      if (firstOpen) setPublishSessionId(firstOpen.id);
    }
  }

  function chooseEvent(nextEventId: string) {
    const nextEvent = events.find((item) => item.id === nextEventId);
    if (!nextEvent) return;
    setEventId(nextEvent.id);
    setForm((current) => ({ ...current, fromArea: "", toArea: "", fromSeat: "", toSeat: "" }));
    setActiveSeatTarget("fromArea");
    setSessionId("all");
    const firstOpen = nextEvent.sessions.find((item) => !item.ended);
    if (firstOpen) setPublishSessionId(firstOpen.id);
  }

  function openPublish(trigger?: HTMLElement) {
    if (noEvents || publishableSessions.length === 0) {
      setMessage(noEvents ? "这个分类暂无官宣场次，暂不能发布" : "这个演出已经结束，暂不能再发布");
      return;
    }
    const selected = activeSession && !activeSession.ended ? activeSession : publishableSessions[0];
    lastDialogTriggerRef.current = trigger ?? publishButtonRef.current;
    setPublishSessionId(selected.id);
    setActiveSeatTarget(form.type === "buy" ? "toArea" : "fromArea");
    setOpen(true);
  }

  function chooseType(type: RecordType) {
    setForm((current) => ({
      ...current,
      type,
      fromArea: type === "buy" ? "" : current.fromArea,
      toArea: type === "sell" ? "" : current.toArea,
      fromSeat: type === "buy" ? "" : current.fromSeat,
      toSeat: type === "sell" ? "" : current.toSeat,
    }));
    setActiveSeatTarget(type === "buy" ? "toArea" : "fromArea");
  }

  function updateArea(target: SeatTarget, value: string) {
    setForm((current) => ({ ...current, [target]: value }));
  }

  async function copyContact(record: SeatRecord) {
    try {
      const response = await fetch(`/api/contact?id=${encodeURIComponent(record.id)}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error);
      await navigator.clipboard.writeText(payload.contact);
      setMessage(payload.demo ? "演示模式未连接真实联系方式" : "联系方式已复制，请礼貌沟通");
    } catch {
      setMessage("暂时无法获取联系方式");
    }
  }

  function rememberManagementCode(id: string, code: string) {
    const next = { ...managementCodes, [id]: code };
    setManagementCodes(next);
    window.localStorage.setItem(MANAGEMENT_CODES_KEY, JSON.stringify(next));
  }

  function forgetManagementCode(id: string) {
    const next = { ...managementCodes };
    delete next[id];
    setManagementCodes(next);
    window.localStorage.setItem(MANAGEMENT_CODES_KEY, JSON.stringify(next));
  }

  function openManager(id = "", code = "", trigger?: HTMLElement) {
    lastDialogTriggerRef.current = trigger ?? publishButtonRef.current;
    setManagedRecordId(id);
    setManagementCodeInput(code);
    setManagerOpen(true);
  }

  async function manageRecord(action: "completed-swap" | "completed-sale" | "delete") {
    if (!managedRecordId.trim() || !managementCodeInput.trim()) {
      setMessage("请输入记录号和管理码");
      return;
    }
    setManaging(true);
    try {
      const response = await fetch("/api/records", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: managedRecordId.trim(), managementCode: managementCodeInput.trim(), action }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "暂时无法管理这条信息");
      setRecords((current) => current.filter((record) => record.id !== managedRecordId.trim()));
      forgetManagementCode(managedRecordId.trim());
      setManagerOpen(false);
      setMessage(action === "completed-swap" ? "已标记为已换，联系方式已关闭" : action === "completed-sale" ? "已标记为已出，联系方式已关闭" : "信息已删除，联系方式已关闭");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "暂时无法管理这条信息");
    } finally {
      setManaging(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const publishSession = activeEvent.sessions.find((item) => item.id === publishSessionId && !item.ended);
    if (!publishSession) {
      setMessage("请先选择一个未开始的场次");
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/records", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, artist: activeEvent.artist, session: publishSession.value }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "提交失败");
      setRecords((current) => [payload.record, ...current]);
      if (payload.managementCode) {
        rememberManagementCode(payload.record.id, payload.managementCode);
        setManagementNotice({ id: payload.record.id, code: payload.managementCode });
      }
      setDemo(Boolean(payload.demo) || demo);
      setForm(emptyForm);
      setOpen(false);
      setSessionId(publishSession.id);
      setMessage(payload.demo ? "已在演示模式预览" : "发布成功，请保存管理码");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "提交失败，请稍后再试");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="site-shell">
      <header className="masthead" id="top">
        <div className="brand-row">
          <a className="brand" href="#top" aria-label="返回换换首页">
            <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
            <span><strong>换换</strong><small>HUANHUAN EXCHANGE</small></span>
          </a>
          <span className="live-pill"><i /> 8–9月场次簿</span>
        </div>
        <div className="compact-hero"><span>TF FAMILY · AUG—SEP 2026</span><strong>选场次，点区域，发布换座</strong></div>
      </header>

      <section className="catalog-panel" aria-label="TF家族演出目录">
        <div className="catalog-title"><span>2026</span><div><small>AUGUST — SEPTEMBER</small><h2>TF 家族演出簿</h2></div></div>
        <div className="family-tabs" role="tablist" aria-label="按家族分类">
          {familyTabs.map((item) => (
            <button type="button" role="tab" aria-selected={familyId === item.id} className={familyId === item.id ? "active" : ""} onClick={() => chooseFamily(item.id)} key={item.id}>{item.label}</button>
          ))}
        </div>
        {noEvents ? (
          <div className="september-empty"><span>{familyId === "september" ? "SEP" : "05"}</span><div><strong>{familyId === "september" ? "9月暂无官宣" : "TF五代暂无官宣演出"}</strong><p>{familyId === "september" ? "截至 8 月 11 日没有检索到可核验的 TF 家族 9 月演出；官宣后再更新，不放网传行程。" : "8–9 月暂未检索到可核验的五代公开售票演出，后续官宣再补。"}</p></div></div>
        ) : (
          <div className="event-tabs" role="tablist" aria-label="选择演出">
            {filteredEvents.map((item) => (
              <button type="button" role="tab" aria-selected={eventId === item.id} className={eventId === item.id ? "active" : ""} onClick={() => chooseEvent(item.id)} key={item.id}>
                <small>{item.city}</small><strong>{item.shortName}</strong><span>{item.sessions.map((session) => session.date.replace("月", "/").replace("日", "")).join(" · ")}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {!noEvents && (
        <>
          <section className="control-panel" aria-label="场次筛选">
            <div className="control-heading">
              <div><span className="section-index">{activeEvent.city.toUpperCase()}</span><h2>{activeEvent.artist}</h2></div>
              <span className="fine-copy">{activeEvent.city} · {activeEvent.sessions.length} 场</span>
            </div>
            <div className="session-grid" role="list" aria-label="选择演出场次">
              <button className={`session-chip session-all ${sessionId === "all" ? "active" : ""}`} onClick={() => setSessionId("all")} type="button">
                <span className="session-date">全部场次</span><span className="session-meta"><small>{activeEvent.sessions.length} 场</small><strong>{activeEvent.city}</strong></span>
              </button>
              {activeEvent.sessions.map((item) => (
                <button className={`session-chip ${sessionId === item.id ? "active" : ""} ${item.ended ? "ended" : ""}`} key={item.id} onClick={() => setSessionId(item.id)} type="button">
                  <span className="session-date">{item.date}</span><span className="session-meta"><small>{item.ended ? "已结束" : item.day}</small><strong>{item.time}</strong></span>
                </button>
              ))}
            </div>
          </section>

          <section className="venue-story" aria-label="演出与场馆信息">
            {activeEvent.venueImage && activeEvent.posterImage ? (
              <div className="venue-images">
                <figure className="venue-photo"><img src={activeEvent.venueImage} alt={`${activeEvent.venue}外观`} /><figcaption>{activeEvent.venue}</figcaption></figure>
                <figure className="event-poster"><img src={activeEvent.posterImage} alt={`${activeEvent.artist}演出海报`} /></figure>
              </div>
            ) : (
              <div className={`event-cover cover-${activeEvent.tone}`}><small>TF FAMILY · 2026</small><strong>{activeEvent.shortName}</strong><span>{activeEvent.city} / {activeEvent.sessions[0].date}</span><i aria-hidden="true" /></div>
            )}
            <div className="venue-copy">
              <span>VENUE NOTE · {activeEvent.city}</span>
              <h3>{activeEvent.venue}</h3>
              <p>{activeEvent.address} · {activeEvent.summary}</p>
              <div className="source-links">
                <a href={activeEvent.sourceUrl} target="_blank" rel="noreferrer">{activeEvent.sourceLabel} ↗</a>
                {activeEvent.venueSourceUrl && <a href={activeEvent.venueSourceUrl} target="_blank" rel="noreferrer">场馆图来源 ↗</a>}
              </div>
            </div>
          </section>
          <div className="public-seat-picker">
            <SeatZonePicker
              eventId={activeEvent.id}
              mode={form.type}
              fromArea={form.fromArea}
              toArea={form.toArea}
              activeTarget={activeSeatTarget}
              onTargetChange={setActiveSeatTarget}
              onAreaChange={updateArea}
            />
          </div>
        </>
      )}

      <aside className="privacy-note"><span className="shield-mark" aria-hidden="true" /><p><strong>联系信息默认脱敏</strong>仅在你主动点击后单条获取。请使用正规平台交易，拒绝提前确认收货。</p></aside>
      {demo && <div className="demo-note" role="status"><span>DEMO</span> 当前展示演示信息。</div>}

      <section className="feed" aria-live="polite">
        <div className="feed-heading"><div><span className="section-index">LIVE</span><h2>{noEvents ? "等待官宣" : `${activeEvent.city}信息板`}</h2></div><span>{visible.length} 条结果</span></div>
        <div className="filter-tabs" role="tablist" aria-label="信息类型">
          {filters.map((item) => <button type="button" role="tab" aria-selected={filter === item.value} className={filter === item.value ? "active" : ""} onClick={() => setFilter(item.value)} key={item.value}>{item.label}</button>)}
        </div>
        {loading ? (
          <div className="loading-state" role="status"><span /><p>正在整理现场信息</p></div>
        ) : visible.length === 0 ? (
          <div className="empty-state"><span className="empty-orbit" aria-hidden="true" /><h3>{noEvents ? "等待可靠官宣" : "这一栏暂时安静"}</h3><p>{noEvents ? "有可靠官宣后会补上场次。" : "换个筛选条件，或者发布第一条信息。"}</p></div>
        ) : (
          <div className="card-list">
            {visible.map((record) => {
              const copy = typeCopy[record.type];
              const matched = isMatch(record, records);
              return (
                <article className={`seat-card tone-${copy.tone}`} key={record.id}>
                  <div className="ticket-edge" aria-hidden="true" />
                  <div className="card-topline"><div className="label-stack"><span className={`type-label type-${record.type}`}><i />{copy.label}</span>{matched && <span className="match-label">MATCH · 可能匹配</span>}</div><time>{relativeTime(record.createdAt)}</time></div>
                  <div className="session-line"><span aria-hidden="true" />{record.session}<i />{record.artist}</div>
                  <div className={`route route-${record.type}`}>
                    {record.type === "buy" ? <div className="route-block route-wide"><small>{copy.action}</small><strong>{record.toArea}</strong>{record.toSeat && <em className="seat-detail">具体座位：{record.toSeat}</em>}</div> : <><div className="route-block"><small>{copy.from}</small><strong>{record.fromArea}</strong>{record.fromSeat && <em className="seat-detail">具体座位：{record.fromSeat}</em>}</div>{record.type === "swap" && <span className="route-arrow" aria-hidden="true"><i /><i /></span>}<div className="route-block"><small>{copy.action}</small><strong>{record.type === "sell" ? record.price || "面议" : record.toArea}</strong>{record.type === "swap" && record.toSeat && <em className="seat-detail">具体座位：{record.toSeat}</em>}</div></>}
                  </div>
                  <div className="tag-row">{record.type !== "sell" && record.price && <span>{record.price}</span>}{record.extra && <span>{record.extra}</span>}{record.group && <span>{record.group}</span>}</div>
                  {record.note && <p className="card-note">“{record.note}”</p>}
                  <div className="card-footer"><div className="masked-contact"><small>CONTACT</small><strong>{record.contactMasked}</strong></div><div className="card-actions">{managementCodes[record.id] && <button type="button" className="manage-record-button" onClick={(event) => openManager(record.id, managementCodes[record.id], event.currentTarget)}>管理我的信息</button>}<button type="button" onClick={() => copyContact(record)}><span aria-hidden="true" />复制联系</button></div></div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <footer className="site-footer"><span className="footer-wave" aria-hidden="true"><i /><i /><i /></span><p>非官方粉丝互助信息板</p><small>演出资料以主办方与正规票务平台最终公告为准。</small><button className="recover-management" type="button" onClick={(event) => openManager("", "", event.currentTarget)}>管理已有信息</button></footer>

      <button ref={publishButtonRef} className="publish-button" type="button" onClick={(event) => openPublish(event.currentTarget)} aria-disabled={noEvents || publishableSessions.length === 0}><span aria-hidden="true" /><b>{!noEvents && publishableSessions.length ? "发布信息" : "暂无可发场次"}</b></button>

      {open && (
        <div className="sheet-overlay" onMouseDown={() => setOpen(false)}>
          <section ref={dialogRef} className="publish-sheet" role="dialog" aria-modal="true" aria-labelledby="publish-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="sheet-handle" aria-hidden="true" />
            <div className="sheet-header"><div><span className="section-index">NEW</span><h2 id="publish-title">发布 · {activeEvent.city}</h2></div><button type="button" onClick={() => setOpen(false)} aria-label="关闭发布窗口"><i /><i /></button></div>
            <p className="publish-event-name">{activeEvent.artist}<span>{activeEvent.venue}</span></p>
            <form onSubmit={submit}>
              <fieldset className="type-picker"><legend>信息类型</legend>{filters.slice(1).map((item) => <label className={form.type === item.value ? "active" : ""} key={item.value}><input type="radio" name="type" value={item.value} checked={form.type === item.value} onChange={() => chooseType(item.value as RecordType)} /><span />{item.label}</label>)}</fieldset>
              <label className="publish-session-select"><span>选择场次<b>*</b></span><select required aria-label="发布场次下拉选择" value={publishSessionId} onChange={(event) => setPublishSessionId(event.target.value)}>{publishableSessions.map((item) => <option value={item.id} key={item.id}>{item.date} · {item.day} {item.time}</option>)}</select></label>
              <SeatZonePicker
                eventId={activeEvent.id}
                mode={form.type}
                fromArea={form.fromArea}
                toArea={form.toArea}
                activeTarget={activeSeatTarget}
                compact
                onTargetChange={setActiveSeatTarget}
                onAreaChange={updateArea}
              />
              <div className="split-fields seat-detail-fields">
                {form.type !== "buy" && <label><span>当前具体座位 <small>选填</small></span><input maxLength={80} value={form.fromSeat} onChange={(e) => setForm({ ...form, fromSeat: e.target.value })} placeholder="例：12 排 18 座" /></label>}
                {form.type !== "sell" && <label><span>{form.type === "buy" ? "期望具体座位" : "想换具体座位"} <small>选填</small></span><input maxLength={80} value={form.toSeat} onChange={(e) => setForm({ ...form, toSeat: e.target.value })} placeholder="例：12 排 18 座" /></label>}
              </div>
              <div className="form-grid">
                <label><span>联系方式<b>*</b></span><input required maxLength={120} value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="推荐填写微信号或 QQ" /></label>
              </div>
              <details className="optional-details"><summary><span><strong>补充信息</strong><small>票价、差价、同好群、备注</small></span><i aria-hidden="true" /></summary><div className="form-grid optional-grid"><div className="split-fields"><label><span>{form.type === "buy" ? "预算" : "票价"}</span><input maxLength={80} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="例：¥680" /></label><label><span>差价说明</span><input maxLength={80} value={form.extra} onChange={(e) => setForm({ ...form, extra: e.target.value })} placeholder="例：原价互补" /></label></div><label><span>同好群</span><input maxLength={80} value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })} placeholder="选填，不要填写群二维码链接" /></label><label><span>补充说明</span><textarea maxLength={240} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="说明张数、接受区域和交易方式" /></label></div></details>
              <p className="form-privacy"><span aria-hidden="true" />联系方式只在主动点击时单条获取，列表不会直接展示完整内容。</p>
              <button className="submit-button" disabled={submitting} type="submit"><span>{submitting ? "正在发布" : "确认发布"}</span><i aria-hidden="true" /></button>
            </form>
          </section>
        </div>
      )}
      {managementNotice && (
        <div className="sheet-overlay" onMouseDown={() => setManagementNotice(null)}>
          <section ref={dialogRef} className="management-sheet" role="dialog" aria-modal="true" aria-labelledby="management-code-title" onMouseDown={(event) => event.stopPropagation()}>
            <span className="section-index">KEEP</span><h2 id="management-code-title">保存你的管理码</h2><p>换手机后只有这串码能把信息标记为已换、已出或删除。请截图保存。</p><code>{managementNotice.code}</code><small>记录号：{managementNotice.id}</small><button type="button" onClick={() => { navigator.clipboard?.writeText(managementNotice.code); setMessage("管理码已复制"); }}>复制管理码</button><button type="button" className="plain-button" onClick={() => setManagementNotice(null)}>我已保存</button>
          </section>
        </div>
      )}
      {managerOpen && (
        <div className="sheet-overlay" onMouseDown={() => setManagerOpen(false)}>
          <section ref={dialogRef} className="management-sheet" role="dialog" aria-modal="true" aria-labelledby="manage-record-title" onMouseDown={(event) => event.stopPropagation()}>
            <span className="section-index">MANAGE</span><h2 id="manage-record-title">管理我的信息</h2><p>标记后会立刻下架，别人无法再获取你的联系方式。</p>
            <label><span>记录号</span><input value={managedRecordId} onChange={(event) => setManagedRecordId(event.target.value)} placeholder="发布成功时显示的记录号" /></label>
            <label><span>管理码</span><input value={managementCodeInput} onChange={(event) => setManagementCodeInput(event.target.value)} placeholder="输入或粘贴管理码" /></label>
            <div className="management-actions"><button type="button" disabled={managing} onClick={() => manageRecord("completed-swap")}>已换</button><button type="button" disabled={managing} onClick={() => manageRecord("completed-sale")}>已出</button><button type="button" disabled={managing} className="danger-button" onClick={() => manageRecord("delete")}>删除</button></div><button type="button" className="plain-button" onClick={() => setManagerOpen(false)}>取消</button>
          </section>
        </div>
      )}
      {message && <div className="toast" role="status">{message}</div>}
    </main>
  );
}
