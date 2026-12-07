"use client";

import { Award, CheckCircle2, ChevronRight, Gift, Leaf, LockKeyhole, MapPin, Sprout, Sun, TreePine } from "lucide-react";
import { useState } from "react";
import { TeaSeedlingPet } from "@/components/tea-seedling/TeaSeedlingPet";
import { teaPlantStages } from "@/data/demo";
import { getGrowthMeta, useDemoStore } from "@/store/useDemoStore";
import type { ResourceKind, Reward } from "@/types";
import { Modal } from "../ui/Modal";

const actions: { kind: ResourceKind; label: string; resource: string; icon: typeof Sun }[] = [
  { kind: "sunlight", label: "晒太阳", resource: "阳光", icon: Sun },
  { kind: "nutrient", label: "施肥", resource: "养分", icon: Sprout },
];

export function TeaPlantGarden({ embedded = false }: { embedded?: boolean }) {
  const {
    hydrated,
    growthValue,
    hydration,
    resources,
    seedlingMuted,
    setSeedlingMuted,
    useResource: consumeResource,
  } = useDemoStore();
  const meta = getGrowthMeta(growthValue);
  const stageNext = teaPlantStages[Math.min(meta.plantStageIndex + 1, teaPlantStages.length - 1)];
  const progress = stageNext.threshold === meta.plantStage.threshold ? 100 : ((growthValue - meta.plantStage.threshold) / (stageNext.threshold - meta.plantStage.threshold)) * 100;
  return (
    <section className={`garden-card ${embedded ? "garden-embedded" : ""}`}>
      <div className="garden-copy"><span className="eyebrow"><Leaf size={13} /> 这是属于你的小茶苗</span><h2>{meta.plantStage.name}</h2><p>{meta.plantStage.note}</p></div>
      {hydrated ? (
        <TeaSeedlingPet
          hydration={hydration}
          growthValue={growthValue}
          growthStage={meta.plantStageIndex}
          waterUnits={resources.dew}
          waterReward={5}
          muted={seedlingMuted}
          onWaterRequest={() => consumeResource("dew")}
          onMutedChange={setSeedlingMuted}
        />
      ) : <div className="seedling-pet-loading" aria-hidden="true" />}
      <div className="plant-progress"><div><span>成长进度</span><strong>{Math.round(progress)}%</strong></div><i><b style={{ width: `${Math.min(100, progress)}%` }} /></i><small>{meta.plantStageIndex < 4 ? `再成长 ${Math.max(0, stageNext.threshold - growthValue)} 点，长成「${stageNext.name}」` : "每一片新叶都记得你的陪伴"}</small></div>
      <div className="resource-actions seedling-support-actions">{actions.map(({ kind, label, resource, icon: Icon }) => <button key={kind} disabled={resources[kind] < 1} onClick={() => consumeResource(kind)}><span><Icon size={17} /><i>{resources[kind]}</i></span><strong>{label}</strong><small>{resource}</small></button>)}</div>
      <p className="garden-quote">“每一次浇水，都是你认真生活的证明。”</p>
    </section>
  );
}

export function TeaGardenPage() {
  const { rewards, trustedDays } = useDemoStore();
  const [selected, setSelected] = useState<Reward | null>(null);
  const [treeOpen, setTreeOpen] = useState(false);
  return (
    <div className="page garden-page page-enter">
      <header className="page-title"><span className="eyebrow">数字茶园 · 比赛演示数据</span><h1>你的认真，正在长成一棵树。</h1><p>照顾自己获得露水、阳光与养分，也为未来的真实茶山连接积累可信成长日。</p></header>
      <div className="garden-page-grid"><TeaPlantGarden /><section className="level-path-card"><span className="eyebrow">五段可见成长</span><h2>从一粒茶籽，到初成茶树</h2><div className="stage-path">{teaPlantStages.map((stage, index) => <div key={stage.id} className={index <= 1 ? "reached" : ""}><span>{index <= 1 ? <CheckCircle2 size={16} /> : <LockKeyhole size={14} />}</span><div><strong>{stage.name}</strong><small>{stage.threshold} 成长值</small></div></div>)}</div></section></div>
      <section className="reward-section"><div className="section-heading"><div><span className="eyebrow"><Award size={13} /> 奖励中心</span><h2>坚持会留下看得见的纪念</h2></div><p>{trustedDays} 个可信成长日</p></div><div className="reward-grid">{rewards.map((reward) => <button key={reward.id} className={`reward-card reward-${reward.type}`} onClick={() => reward.type === "adoption" ? setTreeOpen(true) : setSelected(reward)}><span className="reward-icon">{reward.type === "digital" ? <Award size={22}/> : reward.type === "physical" ? <Gift size={22}/> : <TreePine size={25}/>}</span><div><small>{reward.type === "digital" ? "数字纪念" : reward.type === "physical" ? "实体奖励资格" : "安化真实茶山"}</small><h3>{reward.title}</h3><p>{reward.description}</p><strong>{reward.unlocked ? "已获得" : reward.requirement}</strong></div><ChevronRight size={18} /></button>)}</div><p className="reward-disclaimer">实际奖励以活动规则、库存、地区和运营审核结果为准。演示不构成免费或无限量兑换承诺。</p></section>
      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.title ?? "奖励详情"} eyebrow="奖励资格说明" size="small">{selected && <div className="reward-detail"><span className="reward-icon"><Gift size={28}/></span><h3>{selected.requirement}</h3><p>{selected.description}</p><ul><li>实物奖励以可信成长日为主要依据</li><li>资格需经活动规则、库存与运营审核确认</li><li>成长值不具现金价值，不支持交易</li></ul><button className="primary-button" onClick={() => setSelected(null)}>知道了</button></div>}</Modal>
      <RealTeaTreeDialog open={treeOpen} onClose={() => setTreeOpen(false)} />
    </div>
  );
}

export function RealTeaTreeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <Modal open={open} onClose={onClose} title="让数字茶苗，在安化真正扎根" eyebrow="365 天真实茶树计划 · 概念预览" size="large"><div className="real-tree-dialog"><div className="tree-hero"><div className="mountain-lines"><i/><i/><i/></div><span className="tree-number">未来档案示例 · AX-2026-0316</span><TreePine size={74}/><h3>坚持 365 天，解锁年度认养资格</h3><p>连接数字陪伴与真实茶产业，不转让土地或茶树产权。</p></div><div className="tree-detail-grid"><div><MapPin size={18}/><span>茶园位置</span><strong>湖南 · 安化（示例）</strong></div><div><Leaf size={18}/><span>茶树品种</span><strong>安化群体种（示例）</strong></div><div><Sprout size={18}/><span>成长档案</span><strong>照片 · 节气 · 采摘记录</strong></div><div><Gift size={18}/><span>年度纪念</span><strong>纪念茶礼 · 茶园活动邀请</strong></div></div><div className="tree-rights"><h4>认养权益预留</h4><p>达到活动条件后，可申请真实茶树年度认养资格、专属编号、节气成长记录、年度纪念茶礼及线下茶园活动邀请。最终权益以届时活动规则为准。</p></div><button className="primary-button" onClick={onClose}>把这份向往留在茶园里</button></div></Modal>;
}
