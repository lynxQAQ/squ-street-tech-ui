<script setup lang="ts">
import { ToolbarRoot } from 'reka-ui'
import {
  ST_LINE_BRIDGE,
  StButton,
  StButtonGroup,
  StButtonGroupItem,
  StCheckbox,
  StDialog,
  StDrawer,
  StDropdownMenu,
  StDropdownMenuContent,
  StDropdownMenuItem,
  StDropdownMenuTrigger,
  StImgBox,
  StInput,
  StSlider,
  StTheme,
  provideStreetTechConfig,
} from 'squ-street-tech-ui'
import { ref } from 'vue'

const clicks = ref(0)
const checked = ref(false)
const name = ref('')
const gain = ref([0.05])
const selection = ref('None')
const fallbackImage = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 40"><rect width="80" height="40" fill="#283536"/><path d="M5 35 35 5 75 35" stroke="#d8fb74" fill="none" stroke-width="2"/></svg>')

provideStreetTechConfig({ portalTarget: '#host-overlays' })
</script>

<template>
  <main>
    <div id="host-overlays" />
    <p id="host-utility-probe" class="fixed">Outside component scope</p>
    <StTheme preset="acid" class="preview">
      <h1>Street-Tech</h1>
      <div class="actions">
        <StButton texture="twill" @click="clicks++">Count {{ clicks }}</StButton>
        <StButton disabled>Disabled</StButton>
        <StButton loading>Loading</StButton>
      </div>
      <ToolbarRoot aria-label="Toolbar">
        <StButtonGroup label="Group">
          <StButtonGroupItem variant="primary">First key</StButtonGroupItem>
          <StButtonGroupItem>Next key</StButtonGroupItem>
        </StButtonGroup>
      </ToolbarRoot>

      <label for="display-name">Display name</label>
      <StInput id="display-name" v-model="name" />
      <label><StCheckbox v-model="checked" /> Enable telemetry</label>
      <StSlider v-model="gain" label="Gain" :min="0.05" :max="1.05" :step="0.2" />
      <output aria-label="Gain value">{{ gain[0] }}</output>

      <div class="actions">
        <StDialog title="Channel settings" description="Settings for the installed package example.">
          <template #trigger><StButton>Open settings</StButton></template>
          <StDrawer title="Advanced settings" description="Nested inside a dialog.">
            <template #trigger><StButton>Open advanced settings</StButton></template>
            <p>Advanced options</p>
          </StDrawer>
        </StDialog>
        <StDialog title="Host portal" to="#host-overlays">
          <template #trigger><StButton>Open host portal</StButton></template>
          <p>Mounted outside the theme.</p>
        </StDialog>
        <StDropdownMenu>
          <StDropdownMenuTrigger as-child><StButton>Actions</StButton></StDropdownMenuTrigger>
          <StDropdownMenuContent aria-label="Channel actions">
            <StDropdownMenuItem @select="selection = 'Saved'">Save selection</StDropdownMenuItem>
          </StDropdownMenuContent>
        </StDropdownMenu>
      </div>
      <output aria-label="Selection">{{ selection }}</output>
      <StImgBox variant="card-thumb" alt="Fallback graphic" :fallback-src="fallbackImage" />
      <svg aria-hidden="true" :viewBox="`0 0 ${ST_LINE_BRIDGE.width} ${ST_LINE_BRIDGE.height}`" class="bridge">
        <path :d="ST_LINE_BRIDGE.path" fill="currentColor" />
      </svg>
    </StTheme>
  </main>
</template>

<style>
body { margin: 0; background: #101216; font: 16px system-ui, sans-serif; }
main { width: min(42rem, calc(100% - 2rem)); margin: 2rem auto; }
.preview { --st-accent: #d8fb74; display: grid; gap: 1rem; }
.actions { display: flex; flex-wrap: wrap; gap: .75rem; }
h1 { margin: 0; }
#host-utility-probe { color: #b9bdc6; }
.bridge { display: block; width: 8rem; color: var(--st-accent); }
</style>
