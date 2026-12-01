import type { VueWrapper } from '@vue/test-utils'
import { DOMWrapper, flushPromises, mount } from '@vue/test-utils'
import {
  ContextMenuContent,
  ContextMenuSubContent,
  DropdownMenuContent,
  DropdownMenuSubContent,
} from 'reka-ui'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import { provideStreetTechConfig } from '../internal/config'
import StTheme from '../st-theme.vue'
import * as context from '../street-tech-contextmenu'
import * as dropdown from '../street-tech-dropdownmenu'

const wrappers: VueWrapper[] = []

afterEach(() => {
  wrappers.splice(0).forEach(wrapper => wrapper.unmount())
  document.body.replaceChildren()
})

async function open_menu(kind: 'dropdown' | 'context', options: {
  to?: HTMLElement
  themed?: boolean
  overrideVariants?: boolean
  overridePositioning?: boolean
} = {}) {
  const select = vi.fn()
  const checked = ref(false)
  const update = vi.fn()
  const content_position = kind === 'dropdown'
    ? { align: 'end', sideOffset: 0, collisionPadding: 0 }
    : { collisionPadding: 0 }
  const {
    StDropdownMenu: Root,
    StDropdownMenuTrigger: Trigger,
    StDropdownMenuContent: Content,
    StDropdownMenuSeparator: Separator,
    StDropdownMenuItem: Item,
    StDropdownMenuSub: Sub,
    StDropdownMenuSubTrigger: SubTrigger,
    StDropdownMenuSubContent: SubContent,
  } = dropdown
  const parts = kind === 'dropdown'
    ? { Root, Trigger, Content, Separator, Item, Sub, SubTrigger, SubContent }
    : {
        Root: context.StContextMenu,
        Trigger: context.StContextMenuTrigger,
        Content: context.StContextMenuContent,
        Separator: context.StContextMenuSeparator,
        Item: context.StContextMenuItem,
        Sub: context.StContextMenuSub,
        SubTrigger: context.StContextMenuSubTrigger,
        SubContent: context.StContextMenuSubContent,
      }
  const fixture = defineComponent({
    components: { ...parts, StTheme },
    setup: () => ({
      to: options.to,
      item_variant: options.overrideVariants ? 'dot-texture' : undefined,
      choice_variant: options.overrideVariants ? 'ink-underline' : undefined,
      content_position: options.overridePositioning ? content_position : {},
      submenu_position: options.overridePositioning
        ? { sideOffset: 0, alignOffset: 0, collisionPadding: 0 }
        : {},
      select,
      checked,
      update,
      host: options.themed === false ? 'div' : StTheme,
    }),
    template: `<component :is="host" preset="acid">
      <Root>
        <Trigger as-child><button>Open</button></Trigger>
        <Content v-bind="content_position" :to="to" aria-label="Actions" :item-variant="item_variant"
          class="min-w-48" style="--st-cut: 6px" viewport-class="max-h-60">
          <Item @select.prevent="select('first')">First</Item>
          <Item disabled @select="select('disabled')">Disabled</Item>
          <Separator />
          <Item as-child @select="select('last')"><button type="button">Last</button></Item>
          <Item v-model="checked" :variant="choice_variant" @update:model-value="update">Mute</Item>
          <Sub>
            <SubTrigger as-child><button type="button">Move</button></SubTrigger>
            <SubContent v-bind="submenu_position" aria-label="Groups" viewport-class="sub-scroll">
              <Item @select="select('move')">Work</Item>
              <Sub>
                <SubTrigger>More groups</SubTrigger>
                <SubContent aria-label="More groups">
                  <Item @select="select('archive')">Archive</Item>
                </SubContent>
              </Sub>
            </SubContent>
          </Sub>
        </Content>
      </Root>
    </component>`,
  })
  const wrapper = mount(fixture, { attachTo: document.body })
  wrappers.push(wrapper)
  const trigger = wrapper.get('button')
  trigger.element.focus()
  if (kind === 'context')
    await trigger.trigger('contextmenu', { button: 2, clientX: 40, clientY: 40 })
  else
    await trigger.trigger('keydown', { key: 'ArrowDown' })
  await flushPromises()
  const body = new DOMWrapper(document.body)
  return { wrapper, body, trigger, select, update, menu: body.get<HTMLElement>('[role="menu"]') }
}

describe.each(['dropdown', 'context'] as const)('%s menu', (kind) => {
  it.each([
    {
      label: 'uses the default',
      overridePositioning: false,
      root: { align: 'start', sideOffset: 5, collisionPadding: 6 },
      submenu: { sideOffset: 14, alignOffset: -14, collisionPadding: 6 },
    },
    {
      label: 'forwards custom',
      overridePositioning: true,
      root: { align: 'end', sideOffset: 0, collisionPadding: 0 },
      submenu: { sideOffset: 0, alignOffset: 0, collisionPadding: 0 },
    },
  ])('$label menu positioning', async ({ overridePositioning, root, submenu }) => {
    const { wrapper, menu } = await open_menu(kind, { overridePositioning })
    if (kind === 'dropdown') {
      expect(wrapper.getComponent(DropdownMenuContent).props()).toMatchObject(root)
    }
    else {
      expect(wrapper.getComponent(ContextMenuContent).props('collisionPadding'))
        .toBe(root.collisionPadding)
    }

    await menu.get('[aria-haspopup="menu"]').trigger('click')
    await flushPromises()
    const sub_content = kind === 'dropdown'
      ? wrapper.getComponent(DropdownMenuSubContent)
      : wrapper.getComponent(ContextMenuSubContent)
    expect(sub_content.props()).toMatchObject(submenu)
  })

  it('keeps a branch open across the inset frame and dismisses it on a sibling item', async () => {
    const { menu } = await open_menu(kind)
    const branch = menu.get<HTMLButtonElement>('button[aria-haspopup="menu"]')
    await branch.trigger('pointerdown', { pointerType: 'mouse' })
    await branch.trigger('click')
    await vi.waitFor(() => expect(branch.attributes('aria-expanded')).toBe('true'))
    branch.element.focus()
    menu.element.focus()
    await flushPromises()
    expect(branch.attributes('aria-expanded')).toBe('true')
    menu.get<HTMLElement>('[role="menuitem"]').element.focus()
    await vi.waitFor(() => expect(branch.attributes('aria-expanded')).toBe('false'))
  })

  it('selects a leaf two levels deep and dismisses all three menus', async () => {
    const { menu, body, select } = await open_menu(kind)
    await menu.get('[aria-haspopup="menu"]').trigger('click')
    await flushPromises()
    await body.get('[aria-label="Groups"] [aria-haspopup="menu"]').trigger('click')
    await flushPromises()
    expect(body.findAll('[role="menu"]')).toHaveLength(3)
    await body.get('[role="menu"][aria-label="More groups"] [role="menuitem"]').trigger('click')
    expect(select).toHaveBeenCalledExactlyOnceWith('archive')
    await vi.waitFor(() => expect(body.find('[role="menu"]').exists()).toBe(false))
  })

  it('opens a themed portal sibling, returns focus to its trigger and closes the tree on selection', async () => {
    const to = document.createElement('section')
    document.body.appendChild(to)
    const { body, menu, select } = await open_menu(kind, { to, overrideVariants: true })
    const branch = menu.get<HTMLButtonElement>('button[aria-haspopup="menu"]')
    expect(branch.attributes('data-item-variant')).toBe('dot-texture')
    branch.element.focus()
    await branch.trigger('keydown', { key: 'ArrowRight' })
    const submenu = () => body.get('[role="menu"][aria-label="Groups"]')
    await vi.waitFor(() => expect(branch.attributes('aria-expanded')).toBe('true'))
    expect(to.contains(submenu().element)).toBe(true)
    expect(menu.element.contains(submenu().element)).toBe(false)
    const item = submenu().get('.sub-scroll [role="menuitem"]')
    expect(item.attributes('data-item-variant')).toBe('dot-texture')
    await item.trigger('keydown', { key: 'ArrowLeft' })
    await vi.waitFor(() => {
      expect(branch.attributes('aria-expanded')).toBe('false')
      expect(document.activeElement).toBe(branch.element)
    })
    await branch.trigger('click')
    await flushPromises()
    await submenu().get('[role="menuitem"]').trigger('click')
    expect(select).toHaveBeenCalledExactlyOnceWith('move')
    await vi.waitFor(() => expect(body.find('[role="menu"]').exists()).toBe(false))
  })

  it('keeps a checked choice when reopened, independently of the highlighted command', async () => {
    const { menu, body, trigger, update } = await open_menu(kind)
    expect(menu.get('[role="menuitem"]').attributes('data-item-variant')).toBe('accent-bar')
    const choice = menu.get('[role="menuitemcheckbox"]')
    expect(choice.attributes()).toMatchObject({ 'aria-checked': 'false', 'data-item-variant': 'accent-bar' })
    await choice.trigger('click')
    expect(update).toHaveBeenCalledExactlyOnceWith(true)
    await vi.waitFor(() => expect(body.find('[role="menu"]').exists()).toBe(false))
    if (kind === 'context')
      await trigger.trigger('contextmenu', { button: 2 })
    else
      await trigger.trigger('keydown', { key: 'ArrowDown' })
    await flushPromises()
    const reopened = body.get('[role="menu"]')
    await reopened.trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(reopened.get('[role="menuitem"]').element)
    const checked = reopened.get('[role="menuitemcheckbox"]')
    expect(checked.attributes()).toMatchObject({ 'aria-checked': 'true', 'data-item-variant': 'accent-bar' })
    await checked.trigger('keydown', { key: 'Enter' })
    expect(update.mock.calls).toEqual([[true], [false]])
  })

  it('allows menu and item variant overrides within the panel viewport', async () => {
    const { menu } = await open_menu(kind, { overrideVariants: true })
    const viewport = menu.get('.st-menu__panel .st-menu__viewport')
    expect(viewport.get('[role="menuitem"]').attributes('data-item-variant')).toBe('dot-texture')
    expect(viewport.get('[role="menuitemcheckbox"]').attributes('data-item-variant')).toBe('ink-underline')
  })

  it('uses the nearest theme and supports disabled skipping, preventable selection and focus return', async () => {
    const { body, trigger, select, menu } = await open_menu(kind)
    expect(menu.element.closest('[data-st-preset="acid"]')).not.toBeNull()
    const [first, disabled, last] = menu.findAll('[role="menuitem"]')
    expect(last!.element.tagName).toBe('BUTTON')
    await menu.trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(first!.element)
    await first!.trigger('keydown', { key: 'Enter' })
    expect(select).toHaveBeenCalledExactlyOnceWith('first')
    expect(body.find('[role="menu"]').exists()).toBe(true)
    await disabled!.trigger('click')
    expect(select).toHaveBeenCalledTimes(1)
    await first!.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(last!.element)
    await last!.trigger('keydown', { key: 'Escape' })
    await vi.waitFor(() => {
      expect(body.find('[role="menu"]').exists()).toBe(false)
      expect(document.activeElement).toBe(trigger.element)
    })
  })

  it('respects an explicit portal target and selects an item once', async () => {
    const to = document.createElement('section')
    document.body.appendChild(to)
    const { menu, select, body } = await open_menu(kind, { to })
    expect(to.contains(menu.element)).toBe(true)
    expect(menu.classes()).toContain('min-w-48')
    expect((menu.element as HTMLElement).style.getPropertyValue('--st-cut')).toBe('6px')
    expect(menu.get('.st-menu__viewport').classes()).toContain('max-h-60')
    expect(menu.attributes('viewport-class')).toBeUndefined()
    await menu.findAll('[role="menuitem"]')[2]!.trigger('click')
    expect(select).toHaveBeenCalledExactlyOnceWith('last')
    await vi.waitFor(() => expect(body.find('[role="menu"]').exists()).toBe(false))
  })

  it('opens outside the trigger tree without a theme provider', async () => {
    const { menu, trigger } = await open_menu(kind, { themed: false })
    expect(document.body.contains(menu.element)).toBe(true)
    expect(trigger.element.parentElement!.contains(menu.element)).toBe(false)
  })
})

it('restores an open dropdown when its owning surface resumes', async () => {
  const suspended = ref(false)
  const update = vi.fn()
  const fixture = defineComponent({
    components: { ...dropdown },
    setup() {
      provideStreetTechConfig({ portalSuspended: suspended })
      return { update }
    },
    template: `<StDropdownMenu default-open @update:open="update">
      <StDropdownMenuTrigger>Actions</StDropdownMenuTrigger>
      <StDropdownMenuContent><StDropdownMenuItem>Option</StDropdownMenuItem></StDropdownMenuContent>
    </StDropdownMenu>`,
  })
  const wrapper = mount(fixture, { attachTo: document.body })
  wrappers.push(wrapper)
  const body = new DOMWrapper(document.body)
  await vi.waitFor(() => expect(body.find('[role="menu"]').exists()).toBe(true))
  suspended.value = true
  await vi.waitFor(() => expect(body.find('[role="menu"]').exists()).toBe(false))
  suspended.value = false
  await vi.waitFor(() => expect(body.find('[role="menu"]').exists()).toBe(true))
  expect(update).not.toHaveBeenCalled()
  await body.get('[role="menuitem"]').trigger('click')
  await vi.waitFor(() => expect(update).toHaveBeenCalledExactlyOnceWith(false))
})
