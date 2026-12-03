<script setup lang="ts">
import { demoImage } from './demo-images'
import DemoIcon from './demo-icon.vue'
import { computed, ref } from 'vue'
import {
  StButton,
  StCheckbox,
  StContextMenu,
  StContextMenuContent,
  StContextMenuItem,
  StContextMenuTrigger,
  StDropdownMenu,
  StDropdownMenuContent,
  StDropdownMenuItem,
  StDropdownMenuTrigger,
  StInput,
  StListRow,
  StNavGroup,
  StNavItem,
  StSectionHeading,
  StSegmentedControl,
  StSidebar,
  StSidebarContent,
  StSidebarFooter,
  StSidebarHeader,
  StSlider,
} from '../index'

const modes = [
  { value: 'play', label: '体验' },
  { value: 'edit', label: '创作' },
]
const destinations = [
  { id: 'all', name: '发现', icon: 'compass' },
  { id: 'saved', name: '已收藏', icon: 'star' },
]
const default_space = '夜行电台'
const spaces = [default_space, '废墟剧场', '星轨站台']
const channels = ref([
  { id: 1, name: '午夜放映室', space: default_space, time: '22:40', saved: true, gain: [70], notify: true, image: 'luzura_shyvyrn_ruined-cathedral' },
  { id: 2, name: '天台合奏', space: default_space, time: '21:15', saved: false, gain: [55], notify: true, image: 'lulu-grasp-the-light' },
  { id: 3, name: '失落的回廊', space: '废墟剧场', time: '20:32', saved: false, gain: [65], notify: false, image: 'luzura_shyvyrn_courtyard' },
  { id: 4, name: '深空来信', space: '星轨站台', time: '18:06', saved: true, gain: [40], notify: true, image: 'vyn-stand-at-crack' },
])
const mode = ref('play')
const destination = ref('all')
const channel_id = ref(1)
const visible_channels = computed(() => channels.value.filter(channel =>
  destination.value === 'all'
  || (destination.value === 'saved' ? channel.saved : channel.space === destination.value),
))
const current = computed(() =>
  visible_channels.value.find(channel => channel.id === channel_id.value) ?? visible_channels.value[0],
)
const list_title = computed(() => destinations.find(item => item.id === destination.value)?.name ?? destination.value)

type ChannelSettings = Pick<(typeof channels.value)[number], 'name' | 'gain' | 'notify' | 'saved'>

function change_settings(update: Partial<ChannelSettings>) {
  if (current.value)
    Object.assign(current.value, update)
}

function create_channel() {
  const id = Math.max(...channels.value.map(channel => channel.id)) + 1
  const space = spaces.includes(destination.value) ? destination.value : default_space
  channels.value.push({
    id,
    name: `新频道 ${id}`,
    space,
    time: '刚刚',
    saved: false,
    gain: [60],
    notify: true,
    image: 'lulu-stand-on-liquid',
  })
  destination.value = space
  channel_id.value = id
  mode.value = 'edit'
}
</script>

<template>
  <div class="workbench">
    <StSidebar aria-label="工作台导航" class="workbench__nav">
      <StSidebarHeader>
        <strong class="workbench__brand"><DemoIcon name="box" /> 街区工作台</strong>
        <StSegmentedControl v-model="mode" :options="modes" aria-label="工作模式" />
      </StSidebarHeader>
      <StSidebarContent navigation-label="导航" list-label="空间" scroll-label="空间列表">
        <template #navigation>
          <StNavItem
            v-for="nav in destinations" :key="nav.id" :active="destination === nav.id"
            @click="destination = nav.id"
          >
            <template #leading>
              <DemoIcon :name="nav.icon" />
            </template>
            {{ nav.name }}
          </StNavItem>
        </template>
        <StNavItem
          v-for="space in spaces" :key="space" compact :active="destination === space"
          @click="destination = space"
        >
          <template #leading>
            <span aria-hidden="true">◈</span>
          </template>
          {{ space }}
        </StNavItem>
      </StSidebarContent>
      <StSidebarFooter>
        <StListRow title="北野" description="频道主持人">
          <template #leading>
            <DemoIcon name="crown" />
          </template>
        </StListRow>
      </StSidebarFooter>
    </StSidebar>

    <StSidebar aria-label="频道栏" class="workbench__channels">
      <StSidebarHeader>
        <StSectionHeading>
          {{ list_title }}
          <template #actions>
            <StButton variant="ghost" size="sm" icon-only aria-label="创建频道" @click="create_channel">
              <DemoIcon name="plus" />
            </StButton>
          </template>
        </StSectionHeading>
      </StSidebarHeader>
      <StSidebarContent>
        <StNavGroup :label="`频道 · ${visible_channels.length}`">
          <li v-for="channel in visible_channels" :key="channel.id">
            <StContextMenu>
              <StContextMenuTrigger as-child>
                <StListRow
                  :title="channel.name || '未命名频道'" :description="channel.space" interactive
                  :active="channel.id === current?.id" @click="channel_id = channel.id"
                >
                  <template #leading>
                    <DemoIcon name="sparkles" />
                  </template>
                  <template #trailing>
                    <small>{{ channel.time }}</small>
                  </template>
                </StListRow>
              </StContextMenuTrigger>
              <StContextMenuContent>
                <StContextMenuItem @select="channel.saved = !channel.saved">
                  {{ channel.saved ? '取消收藏' : '收藏频道' }}
                </StContextMenuItem>
              </StContextMenuContent>
            </StContextMenu>
          </li>
        </StNavGroup>
        <p v-if="!visible_channels.length" class="empty-message">
          暂无收藏频道
        </p>
      </StSidebarContent>
    </StSidebar>

    <article v-if="current" class="workbench__main">
      <div class="workbench__cover">
        <img :src="demoImage(current.image)" alt="">
        <div class="workbench__caption">
          <span>{{ current.space }} / {{ mode === 'edit' ? '创作' : '体验' }}</span>
          <h1>{{ current.name || '未命名频道' }}</h1>
          <StButton v-if="mode === 'play'" @click="mode = 'edit'">
            <template #leading>
              <DemoIcon name="settings" />
            </template>
            编辑频道
          </StButton>
          <StButton v-else variant="secondary" @click="mode = 'play'">
            返回体验
          </StButton>
        </div>
      </div>
      <section class="workbench__section">
        <StSectionHeading>
          {{ mode === 'edit' ? '频道设置' : '收听设置' }}
          <template #actions>
            <StDropdownMenu>
              <StDropdownMenuTrigger as-child>
                <StButton variant="outline" size="sm">
                  频道操作
                </StButton>
              </StDropdownMenuTrigger>
              <StDropdownMenuContent>
                <StDropdownMenuItem @select="change_settings({ saved: !current?.saved })">
                  {{ current.saved ? '取消收藏' : '收藏频道' }}
                </StDropdownMenuItem>
                <StDropdownMenuItem @select="create_channel">
                  创建频道
                </StDropdownMenuItem>
              </StDropdownMenuContent>
            </StDropdownMenu>
          </template>
        </StSectionHeading>
        <div class="workbench__settings">
          <label v-if="mode === 'edit'">
            频道名称
            <StInput
              :model-value="current.name" maxlength="40"
              @update:model-value="change_settings({ name: String($event) })"
            />
          </label>
          <div>
            <div class="workbench__value">
              监听音量 <output>{{ current.gain[0] }}%</output>
            </div>
            <StSlider
              :model-value="current.gain" label="监听音量"
              @update:model-value="change_settings({ gain: $event })"
            />
          </div>
          <label class="workbench__check">
            <StCheckbox
              :model-value="current.notify"
              @update:model-value="change_settings({ notify: $event === true })"
            />
            接收频道通知
          </label>
        </div>
      </section>
    </article>
    <section v-else class="workbench__section">
      <StSectionHeading>选择频道</StSectionHeading>
    </section>
  </div>
</template>

<style scoped src="./workbench.css"></style>
