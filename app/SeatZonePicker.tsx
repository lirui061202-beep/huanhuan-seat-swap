import { getSeatPlan, isSeatZone } from "../lib/seat-zones.mjs";

export type SeatTarget = "fromArea" | "toArea";

type SeatZonePickerProps = {
  eventId: string;
  mode: "swap" | "sell" | "buy";
  fromArea: string;
  toArea: string;
  activeTarget: SeatTarget;
  onTargetChange: (target: SeatTarget) => void;
  onAreaChange: (target: SeatTarget, value: string) => void;
};

export default function SeatZonePicker({
  eventId,
  mode,
  fromArea,
  toArea,
  activeTarget,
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
    const selectAriaLabel = target === "fromArea" ? "当前区域下拉选择" : "想换区域下拉选择";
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

  return (
    <section className="seat-zone-picker" aria-label="座位区域选择">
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

      <div className={`seat-map seat-map-${plan.layout}`}>
        <div className="seat-map-stage"><span>{plan.stageLabel}</span></div>
        <div className="seat-map-groups">
          {groups.map((group) => (
            <div className="seat-zone-group" key={group}>
              <span>{group}</span>
              <div>
                {plan.zones.filter((zone) => zone.group === group).map((zone) => {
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
                })}
              </div>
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
      </div>

      <div className="seat-map-legend" aria-label="已选区域图例">
        {mode !== "buy" && <span className="legend-from"><i /> 当前：{fromArea || "未选"}</span>}
        {mode !== "sell" && <span className="legend-to"><i /> 想换：{toArea || "未选"}</span>}
      </div>

      <div className="seat-area-selects">
        {mode !== "buy" && areaSelect("fromArea", mode === "sell" ? "座位区域" : "当前区域", fromArea)}
        {mode !== "sell" && areaSelect("toArea", mode === "buy" ? "期望区域" : "想换区域", toArea)}
      </div>

      <p className="seat-source-note">
        {plan.sourceKind === "fare-fallback" ? "暂无可核验区号图，先按票档选择。" : "分区用于快速填写，最终以票面区域为准。"}
        {plan.sourceUrl && <a href={plan.sourceUrl} target="_blank" rel="noreferrer">查看来源 ↗</a>}
      </p>
    </section>
  );
}
