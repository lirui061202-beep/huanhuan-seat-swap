"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type RecordType = "swap" | "sell" | "buy";

type SeatRecord = {
  id: string;
  type: RecordType;
  fromArea: string;
  toArea: string;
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
  price: string;
  extra: string;
  contact: string;
  group: string;
  note: string;
};

const artists = ["全部", "TF 家族", "时代少年团", "登陆少年"];
const sessions = ["全部场次", "上海站 · 晚场", "重庆站", "北京站"];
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
const emptyForm: FormState = {
  type: "swap",
  fromArea: "",
  toArea: "",
  price: "",
  extra: "",
  contact: "",
  group: "",
  note: "",
};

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
  return records.some(
    (candidate) =>
      candidate.id !== record.id &&
      candidate.type === "swap" &&
      candidate.fromArea.toLowerCase().includes(to) &&
      candidate.toArea.toLowerCase().includes(from),
  );
}

export default function SeatSwapApp() {
  const [records, setRecords] = useState<SeatRecord[]>([]);
  const [artist, setArtist] = useState("全部");
  const [session, setSession] = useState("全部场次");
  const [filter, setFilter] = useState<"all" | RecordType>("all");
  const [loading, setLoading] = useState(true);
  const [demo, setDemo] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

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
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(""), 3200);
    return () => window.clearTimeout(timer);
  }, [message]);

  const visible = useMemo(
    () =>
      records.filter(
        (record) =>
          record.status !== "已完成" &&
          (artist === "全部" || record.artist === artist) &&
          (session === "全部场次" || record.session.includes(session.split(" · ")[0])) &&
          (filter === "all" || record.type === filter),
      ),
    [records, artist, session, filter],
  );

  const matchedCount = visible.filter((record) => isMatch(record, records)).length;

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

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch("/api/records", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...form,
          artist: artist === "全部" ? "TF 家族" : artist,
          session: session === "全部场次" ? "近期场次" : session,
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "提交失败");
      setRecords((current) => [payload.record, ...current]);
      setDemo(Boolean(payload.demo) || demo);
      setForm(emptyForm);
      setOpen(false);
      setMessage(payload.demo ? "已在演示模式预览，接入数据表后会正式保存" : "发布成功，祝你顺利找到同好");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "提交失败，请稍后再试");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="site-shell">
      <header className="masthead">
        <div className="brand-row">
          <a className="brand" href="#top" aria-label="返回换换首页">
            <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
            <span>
              <strong>换换</strong>
              <small>HUANHUAN EXCHANGE</small>
            </span>
          </a>
          <span className="live-pill"><i /> 信息互助中</span>
        </div>

        <section className="hero" id="top">
          <div className="eyebrow"><span /> FOR EVERY MEETING</div>
          <h1>让好位置，<br /><em>遇见刚好的人。</em></h1>
          <p>面向演唱会同好的换座、出票与收票信息板。</p>
          <div className="hero-meta" aria-label="平台状态">
            <div><strong>{records.length || "—"}</strong><span>当前信息</span></div>
            <div><strong>{matchedCount}</strong><span>可能匹配</span></div>
            <div><strong>脱敏</strong><span>联系保护</span></div>
          </div>
        </section>
      </header>

      <section className="control-panel" aria-label="信息筛选">
        <div className="control-heading">
          <div><span className="section-index">01</span><h2>找到你的场次</h2></div>
          <span className="fine-copy">按艺人与场次筛选</span>
        </div>
        <div className="artist-scroll" role="list" aria-label="选择艺人或团体">
          {artists.map((item) => (
            <button
              className={`artist-chip ${artist === item ? "active" : ""}`}
              key={item}
              onClick={() => setArtist(item)}
              type="button"
            >
              <span className="chip-orbit" aria-hidden="true" />{item}
            </button>
          ))}
        </div>
        <label className="select-wrap">
          <span className="select-mark" aria-hidden="true" />
          <span className="select-copy"><small>演出场次</small><strong>{session}</strong></span>
          <select value={session} onChange={(event) => setSession(event.target.value)} aria-label="选择演出场次">
            {sessions.map((item) => <option key={item}>{item}</option>)}
          </select>
          <span className="chevron" aria-hidden="true" />
        </label>
      </section>

      <aside className="privacy-note">
        <span className="shield-mark" aria-hidden="true" />
        <p><strong>联系信息默认脱敏</strong>仅在你主动点击后单条获取。请使用正规平台交易，拒绝提前确认收货。</p>
      </aside>

      {demo && (
        <div className="demo-note" role="status">
          <span>DEMO</span> 当前展示演示信息，数据服务接入后自动切换。
        </div>
      )}

      <section className="feed" aria-live="polite">
        <div className="feed-heading">
          <div><span className="section-index">02</span><h2>实时信息板</h2></div>
          <span>{visible.length} 条结果</span>
        </div>
        <div className="filter-tabs" role="tablist" aria-label="信息类型">
          {filters.map((item) => (
            <button
              type="button"
              role="tab"
              aria-selected={filter === item.value}
              className={filter === item.value ? "active" : ""}
              onClick={() => setFilter(item.value)}
              key={item.value}
            >{item.label}</button>
          ))}
        </div>

        {loading ? (
          <div className="loading-state" role="status"><span /><p>正在整理现场信息</p></div>
        ) : visible.length === 0 ? (
          <div className="empty-state">
            <span className="empty-orbit" aria-hidden="true" />
            <h3>这一栏暂时安静</h3>
            <p>换个筛选条件，或者发布你的第一条信息。</p>
          </div>
        ) : (
          <div className="card-list">
            {visible.map((record) => {
              const copy = typeCopy[record.type];
              const matched = isMatch(record, records);
              return (
                <article className={`seat-card tone-${copy.tone}`} key={record.id}>
                  <div className="ticket-edge" aria-hidden="true" />
                  <div className="card-topline">
                    <div className="label-stack">
                      <span className={`type-label type-${record.type}`}><i />{copy.label}</span>
                      {matched && <span className="match-label">MATCH · 可能匹配</span>}
                    </div>
                    <time>{relativeTime(record.createdAt)}</time>
                  </div>
                  <div className="session-line"><span aria-hidden="true" />{record.session}<i />{record.artist}</div>
                  <div className={`route route-${record.type}`}>
                    {record.type === "buy" ? (
                      <div className="route-block route-wide"><small>{copy.action}</small><strong>{record.toArea}</strong></div>
                    ) : (
                      <>
                        <div className="route-block"><small>{copy.from}</small><strong>{record.fromArea}</strong></div>
                        {record.type === "swap" && <span className="route-arrow" aria-hidden="true"><i /><i /></span>}
                        <div className="route-block"><small>{copy.action}</small><strong>{record.type === "sell" ? record.price || "面议" : record.toArea}</strong></div>
                      </>
                    )}
                  </div>
                  <div className="tag-row">
                    {record.type !== "sell" && record.price && <span>{record.price}</span>}
                    {record.extra && <span>{record.extra}</span>}
                    {record.group && <span>{record.group}</span>}
                  </div>
                  {record.note && <p className="card-note">“{record.note}”</p>}
                  <div className="card-footer">
                    <div className="masked-contact"><small>CONTACT</small><strong>{record.contactMasked}</strong></div>
                    <button type="button" onClick={() => copyContact(record)}><span aria-hidden="true" />复制联系</button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <footer className="site-footer">
        <span className="footer-wave" aria-hidden="true"><i /><i /><i /></span>
        <p>非官方粉丝互助信息板</p>
        <small>请独立核验票务信息，谨防脱离正规平台交易。</small>
      </footer>

      <button className="publish-button" type="button" onClick={() => setOpen(true)}>
        <span aria-hidden="true" /><b>发布信息</b>
      </button>

      {open && (
        <div className="sheet-overlay" onMouseDown={() => setOpen(false)}>
          <section
            className="publish-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="publish-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="sheet-handle" aria-hidden="true" />
            <div className="sheet-header">
              <div><span className="section-index">NEW</span><h2 id="publish-title">发布一条信息</h2></div>
              <button type="button" onClick={() => setOpen(false)} aria-label="关闭发布窗口"><i /><i /></button>
            </div>
            <form onSubmit={submit}>
              <fieldset className="type-picker">
                <legend>信息类型</legend>
                {filters.slice(1).map((item) => (
                  <label className={form.type === item.value ? "active" : ""} key={item.value}>
                    <input
                      type="radio"
                      name="type"
                      value={item.value}
                      checked={form.type === item.value}
                      onChange={() => setForm((current) => ({ ...current, type: item.value as RecordType }))}
                    />
                    <span />{item.label}
                  </label>
                ))}
              </fieldset>
              <div className="form-grid">
                {form.type !== "buy" && (
                  <label><span>{form.type === "sell" ? "座位区域" : "当前区域"}<b>*</b></span><input required maxLength={80} value={form.fromArea} onChange={(e) => setForm({ ...form, fromArea: e.target.value })} placeholder="例：看台 205 · 12 排" /></label>
                )}
                {form.type !== "sell" && (
                  <label><span>{form.type === "buy" ? "期望区域" : "想换区域"}<b>*</b></span><input required maxLength={80} value={form.toArea} onChange={(e) => setForm({ ...form, toArea: e.target.value })} placeholder="例：内场 B3 或相邻区域" /></label>
                )}
                <div className="split-fields">
                  <label><span>{form.type === "buy" ? "预算" : "票价"}</span><input maxLength={80} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="例：¥680" /></label>
                  <label><span>差价说明</span><input maxLength={80} value={form.extra} onChange={(e) => setForm({ ...form, extra: e.target.value })} placeholder="例：原价互补" /></label>
                </div>
                <label><span>联系方式<b>*</b></span><input required maxLength={120} value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="推荐填写微信号或 QQ" /></label>
                <label><span>同好群</span><input maxLength={80} value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })} placeholder="选填，不要填写群二维码链接" /></label>
                <label><span>补充说明</span><textarea maxLength={240} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="说明张数、接受的区域和交易方式" /></label>
              </div>
              <p className="form-privacy"><span aria-hidden="true" />联系方式只在主动点击时单条获取，列表不会直接展示完整内容。</p>
              <button className="submit-button" disabled={submitting} type="submit">
                <span>{submitting ? "正在发布" : "确认发布"}</span><i aria-hidden="true" />
              </button>
            </form>
          </section>
        </div>
      )}

      {message && <div className="toast" role="status">{message}</div>}
    </main>
  );
}
