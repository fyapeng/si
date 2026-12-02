import { useState } from 'react';
import { BookOpen, Feather, HeartHandshake, Scale } from 'lucide-react';

const DEATH_EDU_MODULES = [
  {
    id: 'moments',
    tab: '死亡认知与有限性',
    icon: Feather,
    title: '打破忌讳：为什么我们需要严肃的“死亡教育”',
    lead: '现代教育教会人如何竞争、求职与规划成功，却极少教人如何面对疾病终末、亲人离世与自身的有限性。死亡教育不是渲染悲观，而是把“时间有限”这一真实约束纳入当下的生活决策。',
    points: [
      { label: '生理与临床视角', detail: '理解呼吸、循环与脑干功能的渐进不可逆过程，消除对“死亡瞬间”的未知恐惧与过度想象。' },
      { label: '心理学视角', detail: '直面有限性能够显著降低无意义的比较与内耗，让人把注意力收回到真正重要的人与事上。' },
      { label: '生命统计学与决策', detail: '从微死亡单位（Micromort）到风险权衡，理性理解安全边界而不陷入杞人忧天。' },
    ],
  },
  {
    id: 'hospice',
    tab: '安宁疗护与尊严',
    icon: HeartHandshake,
    title: '当医学到达边界：从“延长痛苦”转向“舒适与陪伴”',
    lead: '阿图·葛文德在《最好的告别》中指出：现代医学擅长对抗急性病，但在生命终末期，过度侵入性抢救往往只是延长了死亡过程本身，而非有尊严的生命。',
    points: [
      { label: '疼痛与症状控制', detail: '安宁疗护（Palliative & Hospice Care）的核心不是放弃治疗，而是将全部专业资源用于缓解疼痛、呼吸困难与焦虑。' },
      { label: '医疗沟通', detail: '医生、患者与家属之间需要坦诚的“目标对齐”对话：在余下的日子里，患者最在意的是什么？' },
      { label: '居家与机构照护', detail: '让患者尽可能在熟悉的环境与亲人陪伴中度过最后阶段，减少冰冷 ICU 中的孤立感。' },
    ],
  },
  {
    id: 'directives',
    tab: '生前预嘱与沟通',
    icon: Scale,
    title: '在清醒时为自己做决定：预先医疗指示（Advance Directives）',
    lead: '把艰难的医疗抉择留给危机时刻的家属，往往会制造巨大的愧疚与家庭分歧。生前预嘱是一份写给家人的温柔契约。',
    points: [
      { label: '心肺复苏与插管意愿', detail: '在不可逆终末期状态下，明确表达是否希望接受机械通气、心肺复苏或鼻饲管等维持措施。' },
      { label: '指定医疗代理人', detail: '明确一位充分理解自己价值观的亲友作为代理人，在自己失去表达能力时替自己发声。' },
      { label: '日常家庭对话', detail: '趁父母与自己都健康清醒时，找一个平静的契机自然聊起这些安排。' },
    ],
  },
  {
    id: 'rituals',
    tab: '告别仪式与哲学',
    icon: BookOpen,
    title: '纵浪大化中，不喜亦不惧：跨文化告别与大化书单',
    lead: '从庄子鼓盆而歌、陶渊明《形影神》，到蒙田“学哲学就是学死”，人类数千年的思想史都在回答同一件事：如何与告别和解。',
    points: [
      { label: '哀伤抚慰', detail: '告别仪式不是形式主义，它为生者提供合法表达悲伤、完成心理告别与重建社会支持的容器。' },
      { label: '《形影神》三声部', detail: '形（肉身享乐）与影（名声执念）皆有尽头，唯有神（精神释怀）能在顺应自然中获得自在。' },
      { label: '推荐读本', detail: '《最好的告别》《当呼吸化为空气》《庄子·大宗师》《蒙田随笔集》。' },
    ],
  },
];

export function MagazineSection() {
  const [activeId, setActiveId] = useState('moments');
  const current = DEATH_EDU_MODULES.find((m) => m.id === activeId) || DEATH_EDU_MODULES[0];
  const Icon = current.icon;

  return (
    <div className="space-y-14">
      <section className="rounded-3xl bg-[#131A22] border border-white/10 p-6 sm:p-10 space-y-8 text-[#EDECE7]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="font-mono-tab text-[12px] tracking-[0.16em] uppercase text-[#C96442]">
              DEATH EDUCATION · 死亡教育专题
            </div>
            <h2 className="font-editorial text-[24px] sm:text-[28px] font-bold">
              直面有限的四堂课
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {DEATH_EDU_MODULES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveId(m.id)}
                className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                  activeId === m.id
                    ? 'bg-[#C96442] text-[#0B0F14]'
                    : 'bg-white/[0.06] text-[#EDECE7] border border-white/10 hover:bg-white/[0.12]'
                }`}
              >
                {m.tab}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#0B0F14] border border-white/10 p-6 sm:p-8 space-y-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[#C96442] font-mono-tab text-[12px]">
              <Icon className="w-4 h-4" />
              <span>{current.tab}</span>
            </div>
            <h3 className="font-editorial text-[22px] sm:text-[26px] font-bold leading-snug">{current.title}</h3>
            <p className="text-[15px] leading-[1.85] text-[#B8B4AA]">{current.lead}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {current.points.map((pt) => (
              <div key={pt.label} className="rounded-2xl bg-[#131A22] p-5 space-y-2 border border-white/8">
                <div className="font-mono-tab text-[12px] font-semibold text-[#C96442]">{pt.label}</div>
                <p className="text-[13.5px] leading-[1.78] text-[#D2CFC7]">{pt.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
