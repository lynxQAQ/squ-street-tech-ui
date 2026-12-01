<script setup lang="ts">
import { demoImage } from '../stories/demo-images'
import DemoIcon from '../stories/demo-icon.vue'
import StBubble from './st-bubble.vue'

const lulu = demoImage('profile-lulu-drawing-1', 'avatar')
const vyn = demoImage('profile-vyn-jojo-1', 'avatar')
</script>

<template>
  <div class="specimen">
    <section>
      <h3>Speech · 对白</h3>
      <div class="conversation">
        <StBubble>
          <template #avatar>
            <img :src="vyn" alt="维恩">
          </template>
          东门见？我在涂鸦墙旁边。
        </StBubble>
        <StBubble side="outgoing">
          <template #avatar>
            <img :src="lulu" alt="露露">
          </template>
          快到了！
        </StBubble>
      </div>
    </section>
    <section>
      <h3>Reply · 回复</h3>
      <StBubble variant="reply" side="outgoing" reply-to="维恩：带上你的喷漆罐。">
        <template #avatar>
          <img :src="lulu" alt="露露">
        </template>
        荧光黄和月光银，都带了。
      </StBubble>
    </section>
    <section>
      <h3>System · 系统广播</h3>
      <StBubble variant="system" label="街区广播">
        末班列车将在 04:00 发车。
      </StBubble>
    </section>
    <section>
      <h3>Quote · 引言</h3>
      <StBubble variant="quote">
        墙上的每一道颜色，都是有人来过的证明。
      </StBubble>
    </section>
    <section>
      <h3>Tip · 提示</h3>
      <StBubble variant="tip" label="TIP">
        长按路标，查看附近的涂鸦点。
      </StBubble>
    </section>
    <section>
      <h3>Mini · 短句</h3>
      <div class="samples">
        <StBubble variant="mini" aria-label="正在输入">
          •••
        </StBubble>
        <StBubble variant="mini" side="outgoing">
          收到
        </StBubble>
      </div>
    </section>
    <section>
      <h3>Status · 状态</h3>
      <div class="samples">
        <StBubble variant="status">
          在线
        </StBubble>
        <StBubble variant="status" status="away">
          暂离
        </StBubble>
        <StBubble variant="status" status="offline">
          离线
        </StBubble>
      </div>
    </section>
    <section>
      <h3>Floating · 浮标</h3>
      <div class="samples">
        <StBubble variant="floating">
          +EXP
        </StBubble>
        <StBubble variant="floating" class="reaction" role="img" aria-label="喜欢">
          <template #icon>
            <DemoIcon name="heart" />
          </template>
        </StBubble>
      </div>
    </section>
  </div>
</template>

<style scoped>
.specimen {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(290px, 100%), 1fr));
  max-width: 1360px;
  overflow: clip;
  gap: 1px;
  background: var(--st-line);
}
section {
  min-width: 0;
  padding: clamp(18px, 2.4vw, 32px);
  background: radial-gradient(ellipse at 100% 0, var(--st-raised), transparent 76%), var(--st-panel);
}
h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 18px;
  color: var(--st-text);
  font-weight: 700;
  font-style: italic;
}
h3::before {
  content: '';
  width: 9px;
  height: .85em;
  background: linear-gradient(90deg, var(--st-accent) 36%, transparent 37% 64%, var(--st-accent) 65%);
  transform: skewX(-23deg);
}
.conversation { display: grid; justify-items: start; gap: 8px; }
.conversation > :last-child { justify-self: end; }
.samples { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.reaction { --st-bubble-accent: #e78df6; }
</style>
