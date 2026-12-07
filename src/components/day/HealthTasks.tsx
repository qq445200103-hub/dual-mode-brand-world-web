"use client";

import { Bell, Camera, Check, ChevronRight, Clock3, Coffee, Droplets, Footprints, HeartHandshake, ImagePlus, Leaf, MoonStar, ShieldCheck, Smartphone, Sparkles, Sun, Timer, Upload } from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import { demoService } from "@/services/demoService";
import { useDemoStore } from "@/store/useDemoStore";
import type { HealthTask, VerificationMethod } from "@/types";
import { Modal } from "../ui/Modal";

const taskIcons = { hydrate: Droplets, tea: Coffee, move: Footprints, sleep: MoonStar };
const resourceMeta = { dew: { label: "露水", icon: Droplets }, sunlight: { label: "阳光", icon: Sun }, nutrient: { label: "养分", icon: Leaf } };
const verificationNames: Record<VerificationMethod, string> = { self: "自我记录", photo: "照片记录", health: "健康数据" };

export function HealthTaskList() {
  const { tasks } = useDemoStore();
  return <div className="task-list seedling-task-list">{tasks.map((task, index) => <HealthTaskCard key={task.id} task={task} index={index} />)}</div>;
}

function HealthTaskCard({ task, index }: { task: HealthTask; index: number }) {
  const { completeTask, updateReminder } = useDemoStore();
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [time, setTime] = useState(task.reminder.time);
  const [enabled, setEnabled] = useState(task.reminder.enabled);
  const Icon = taskIcons[task.id as keyof typeof taskIcons] ?? Sparkles;
  const resource = resourceMeta[task.resource];
  const ResourceIcon = resource.icon;

  return (
    <article className={`task-card seedling-task seedling-task-${task.id} ${task.completed ? "completed" : ""}`} style={{ "--delay": `${index * 70}ms` } as React.CSSProperties}>
      <div className="task-icon"><Icon size={21} /></div>
      <div className="task-copy"><div className="task-title-row"><span>{task.time}</span><h3>{task.title}</h3></div><p>{task.description}</p><div className="task-tags"><span><Timer size={13} />{task.duration}</span><span>+{task.growthValue}{task.healthGrowthValue ? ` / ${task.healthGrowthValue}` : ""} 成长</span><span><ResourceIcon size={13} />{resource.label}</span></div></div>
      <div className="task-actions">
        <button className={`reminder-button ${task.reminder.enabled ? "on" : ""}`} aria-label={`设置${task.title}提醒`} onClick={() => setReminderOpen(true)}><Bell size={16} />{task.reminder.enabled && <i />}</button>
        <button className={task.completed ? "done-button" : "task-primary"} disabled={task.completed} onClick={() => task.verificationMethods.length === 1 ? completeTask(task.id, "self") : setVerifyOpen(true)}>{task.completed ? <><Check size={16} />已完成</> : <>开始<ChevronRight size={16} /></>}</button>
      </div>

      <Modal open={reminderOpen} onClose={() => setReminderOpen(false)} title="给这件小事一个轻轻的提醒" eyebrow="站内模拟提醒" size="small">
        <div className="reminder-dialog"><label className="switch-row"><span><strong>开启提醒</strong><small>演示版不会发送系统推送</small></span><input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} /><i /></label><label className="time-field"><Clock3 size={18} /><span>提醒时间</span><input type="time" value={time} onChange={(event) => setTime(event.target.value)} /></label><button className="primary-button" onClick={() => { updateReminder(task.id, enabled, time); setReminderOpen(false); }}>保存模拟提醒</button><button className="text-button" onClick={() => alert(`模拟通知：${task.title}。现在方便照顾自己一下吗？`)}>现在触发一次站内通知</button></div>
      </Modal>
      <VerificationDialog task={task} open={verifyOpen} onClose={() => setVerifyOpen(false)} />
    </article>
  );
}

function VerificationDialog({ task, open, onClose }: { task: HealthTask; open: boolean; onClose: () => void }) {
  const { completeTask, showToast } = useDemoStore();
  const [method, setMethod] = useState<VerificationMethod>(task.verificationMethods[0]);
  const [preview, setPreview] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [healthResult, setHealthResult] = useState<{ steps: number; minutes: number } | null>(null);

  const finish = async () => {
    if (method === "photo" && !preview) { showToast("请先选择一张本地图片用于演示预览"); return; }
    if (method === "health" && !healthResult) { showToast("请先完成一次模拟连接"); return; }
    await demoService.record(task, method);
    completeTask(task.id, method);
    onClose();
  };

  const connect = async () => {
    setConnecting(true);
    const result = await demoService.connect("demo-health");
    setHealthResult({ steps: result.steps, minutes: result.minutes });
    setConnecting(false);
  };

  return (
    <Modal open={open} onClose={onClose} title={`记录「${task.title}」`} eyebrow="选择适合你的验证方式" size="medium">
      <div className="verification-dialog">
        <div className="verification-tabs">
          {task.verificationMethods.map((item) => { const Icon = item === "self" ? HeartHandshake : item === "photo" ? Camera : Smartphone; return <button key={item} className={method === item ? "active" : ""} onClick={() => setMethod(item)}><Icon size={18} /><span>{verificationNames[item]}</span>{item !== "self" && <small>可信</small>}</button>; })}
        </div>
        {method === "self" && <div className="verification-panel self-panel"><div className="soft-illustration"><HeartHandshake size={32} /></div><h3>相信你的自我记录</h3><p>适合轻量日常任务，可推动虚拟茶树成长。每日获取有上限，不单独作为高价值实物奖励依据。</p></div>}
        {method === "photo" && <div className="verification-panel"><label className={`photo-upload ${preview ? "has-preview" : ""}`}>{preview ? <Image src={preview} alt="本地打卡预览" fill sizes="520px" unoptimized /> : <><ImagePlus size={30} /><strong>选择一张照片</strong><span>仅用于当前演示，不会上传</span></>}<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setPreview(String(reader.result)); reader.readAsDataURL(file); }} /></label>{preview && <button className="text-button" onClick={() => setPreview(null)}><Upload size={15} />重新选择</button>}<div className="privacy-note"><ShieldCheck size={16} />模拟识别仅展示产品流程，不会把图片发送到服务器。</div></div>}
        {method === "health" && <div className="verification-panel health-panel"><div className="health-providers"><span>Apple Health<small>未来接入</small></span><span>华为运动健康<small>未来接入</small></span></div>{healthResult ? <div className="health-result"><ShieldCheck size={26} /><div><strong>健康数据已模拟验证</strong><span>{healthResult.steps.toLocaleString()} 步 · 运动 {healthResult.minutes} 分钟</span></div></div> : <button className="connect-button" disabled={connecting} onClick={connect}><Smartphone size={18} />{connecting ? "正在生成模拟记录…" : "模拟连接健康数据"}</button>}<p>演示不会读取真实设备数据，也不代表已接入上述平台。</p></div>}
        <button className="primary-button" onClick={finish}>确认记录并领取成长</button>
      </div>
    </Modal>
  );
}
