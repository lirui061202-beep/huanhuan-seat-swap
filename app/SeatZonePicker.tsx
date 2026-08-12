import { getSeatPlan, isSeatZone } from "../lib/seat-zones.mjs";

export type SeatTarget = "fromArea" | "toArea";

type SeatZonePickerProps = {
  eventId: string;
  mode: "swap" | "sell" | "buy";
  fromArea: string;
  toArea: string;
  activeTarget: SeatTarget;
  compact?: boolean;
  onTargetChange: (target: SeatTarget) => void;
  onAreaChange: (target: SeatTarget, value: string) => void;
};

export default function SeatZonePicker({
  eventId,
  mode,
  fromArea,
  toArea,
  activeTarget,
  compact = false,
  onTargetChange,
  onAreaChange,
}: SeatZonePickerProps) {
  const plan = getSeatPlan(eventId);
  if (!plan) return null;
  const activePlan = plan;

  const groups = [...new Set(activePlan.zones.filter((zone) => zone.group !== "其他").map((zone) => zone.group))];
  const selectedValue = (value: string) => {
    if (!value) return "";
    return isSeatZone(eventId, value) ? value : "其他区域";
  };
  const selectedFrom = selectedValue(fromArea);
  const selectedTo = selectedValue(toArea);

  function chooseArea(target: SeatTarget, value: string) {
    onAreaChange(target, value);
    if (mode === "swap" && target === "fromArea" && value) onTargetChange("toArea");
  }

  function chooseFromMap(value: string) {
    const target = mode === "sell" ? "fromArea" : mode === "buy" ? "toArea" : activeTarget;
    chooseArea(target, value);
  }

  function areaSelect(target: SeatTarget, label: string, value: string) {
    const selectValue = selectedValue(value);
    const isCustom = selectValue === "其他区域";
    const selectAriaLabel = `${label}下拉选择`;
    return (
      <label className={`seat-area-select ${activeTarget === target ? "is-active" : ""}`}>
        <span>{label}<b>*</b></span>
        <select
          required
          aria-label={selectAriaLabel}
          value={selectValue}
          onFocus={() => onTargetChange(target)}
          onChange={(event) => chooseArea(target, event.target.value)}
        >
          <option value="">请选择区域</option>
          {groups.map((group) => (
            <optgroup label={group} key={group}>
              {activePlan.zones.filter((zone) => zone.group === group).map((zone) => (
                <option value={zone.value} key={zone.value}>{zone.label}</option>
              ))}
            </optgroup>
          ))}
          <option value="其他区域">其他区域</option>
        </select>
        {isCustom && (
          <input
            required
            maxLength={80}
            aria-label={`${label}补充输入`}
            value={value === "其他区域" ? "" : value}
            onFocus={() => onTargetChange(target)}
            onChange={(event) => onAreaChange(target, event.target.value)}
            placeholder="只需补充票面上的区号"
          />
        )}
      </label>
    );
  }

  function zoneButton(zone: (typeof activePlan.zones)[number]) {
    const fromSelected = selectedFrom === zone.value;
    const toSelected = selectedTo === zone.value;
    return (
      <button
        type="button"
        className={`seat-zone-button ${fromSelected ? "is-from" : ""} ${toSelected ? "is-to" : ""}`}
        aria-pressed={fromSelected || toSelected}
        aria-label={`${zone.label}${fromSelected ? "，当前区域" : ""}${toSelected ? "，想换区域" : ""}`}
        onClick={() => chooseFromMap(zone.value)}
        key={zone.value}
      >
        {zone.label.replace(/元票档$/, "")}
      </button>
    );
  }

  function groupBody(group: string) {
    const zones = activePlan.zones.filter((zone) => zone.group === group);
    const hasDirections = zones.some((zone) => ["east", "north", "west"].includes(zone.sector));
    if (!hasDirections) return <div className="seat-zone-row">{zones.map(zoneButton)}</div>;
    return (
      <div className="seat-tier-layout">
        <div className="seat-sector seat-sector-north"><span>北</span>{zones.filter((zone) => zone.sector === "north").map(zoneButton)}</div>
        <div className="seat-sector seat-sector-west"><span>西</span>{zones.filter((zone) => zone.sector === "west").map(zoneButton)}</div>
        <div className="seat-sector seat-sector-field" aria-hidden="true">内场</div>
        <div className="seat-sector seat-sector-east"><span>东</span>{zones.filter((zone) => zone.sector === "east").map(zoneButton)}</div>
      </div>
    );
  }

  const spatialMap = (
    <div className={`seat-map seat-map-${plan.layout}`}>
      <div className="seat-map-stage"><span>{plan.stageLabel}</span></div>
      <div className="seat-map-groups">
        {groups.map((group) => {
          const directional = activePlan.zones.some((zone) => zone.group === group && ["east", "north", "west"].includes(zone.sector));
          return directional ? (
            <details className="seat-tier-group" key={group}>
              <summary>{group}<i aria-hidden="true" /></summary>
              {groupBody(group)}
            </details>
          ) : (
            <div className="seat-zone-group" key={group}>
              <span>{group}</span>
              {groupBody(group)}
            </div>
          );
        })}
        <button
          type="button"
          className={`seat-zone-button seat-zone-other ${selectedFrom === "其他区域" ? "is-from" : ""} ${selectedTo === "其他区域" ? "is-to" : ""}`}
          aria-pressed={selectedFrom === "其他区域" || selectedTo === "其他区域"}
          onClick={() => chooseFromMap("其他区域")}
        >
          其他区域
        </button>
      </div>
    </div>
  );

  const verifiedList = (
    <div className={`seat-evidence-list seat-evidence-${plan.renderMode}`}>
      {groups.map((group) => (
        <div className="seat-zone-group" key={group}>
          <span>{group}</span>
          <div className="seat-zone-row">{activePlan.zones.filter((zone) => zone.group === group).map(zoneButton)}</div>
        </div>
      ))}
      <button
        type="button"
        className={`seat-zone-button seat-zone-other ${selectedFrom === "其他区域" ? "is-from" : ""} ${selectedTo === "其他区域" ? "is-to" : ""}`}
        aria-pressed={selectedFrom === "其他区域" || selectedTo === "其他区域"}
        onClick={() => chooseFromMap("其他区域")}
      >
        其他区域
      </button>
    </div>
  );
  const selectionView = plan.renderMode === "spatial-reference" ? spatialMap : verifiedList;
  const viewLabel = plan.renderMode === "fare-only" ? "展开票档选择" : plan.renderMode === "tier-only" ? "展开已公开分区" : "展开区域图点选";

  return (
    <section className={`seat-zone-picker ${compact ? "seat-zone-picker-compact" : ""}`} aria-label="座位区域选择">
      <div className="seat-picker-heading">
        <div><span>座位及视野</span><strong>点击区域选择</strong></div>
        <small>资料类型 · {plan.sourceLabel}</small>
      </div>

      {mode === "swap" && (
        <div className="seat-target-switch" aria-label="选择正在填写的区域">
          <button type="button" className={activeTarget === "fromArea" ? "active" : ""} onClick={() => onTargetChange("fromArea")}>
            <span>1</span> 当前区域 {fromArea && <i>已选</i>}
          </button>
          <button type="button" className={activeTarget === "toArea" ? "active" : ""} onClick={() => onTargetChange("toArea")}>
            <span>2</span> 想换区域 {toArea && <i>已选</i>}
          </button>
        </div>
      )}

      {compact ? <details className="compact-seat-map"><summary>{viewLabel}<i aria-hidden="true" /></summary>{selectionView}</details> : selectionView}

      <div className="seat-map-legend" aria-label="已选区域图例">
        {mode !== "buy" && <span className="legend-from"><i /> 当前：{fromArea || "未选"}</span>}
        {mode !== "sell" && <span className="legend-to"><i /> 想换：{toArea || "未选"}</span>}
      </div>

      <div className="seat-area-selects">
        {mode !== "buy" && areaSelect("fromArea", mode === "sell" ? "座位区域" : "当前区域", fromArea)}
        {mode !== "sell" && areaSelect("toArea", mode === "buy" ? "期望区域" : "想换区域", toArea)}
      </div>

      <p className="seat-source-note">
        {plan.renderMode === "fare-only" ? "暂无可核验区号图，只按票档选择，不代表座位方位。" : plan.renderMode === "tier-only" ? "仅展示已公开层级，不代表左右或远近方位。" : "粉丝参考已按单面台校正：舞台在上，北侧更远；最终以票面区域为准。"}
        {plan.sourceUrl && <a href={plan.sourceUrl} target="_blank" rel="noreferrer">查看来源 ↗</a>}
      </p>
    </section>
  );
}
