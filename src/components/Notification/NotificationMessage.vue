<template>
  <article
    @click="emit('read')"
    :data-severity="notification.severity"
    :class="{
      'modal-notification': true,
      'modal-notification--unread': !notification.isRead,
      'modal-notification--expanded': isExpanded
    }"
    :data-testid="`NotificationMessage-${notification.id}`"
  >
    <div class="modal-notification-container">
      <div
        class="modal-notification-info"
        :data-testid="`NotificationMessage-${notification.id}-Info`"
      >
        <div
          class="modal-notification-info__left"
          :data-testid="`NotificationMessage-${notification.id}-Info-Left`"
        >
          <div class="modal-notification-avatar">
            <Avatar
              alt=""
              class="modal-notification-avatar-img"
              :data-testid="`NotificationMessage-${notification.id}-Avatar`"
              src="system"
            />
          </div>
          <div class="modal-notification-author">
            <span
              class="modal-notification-author-name"
              :data-testid="`NotificationMessage-${notification.id}-AuthorName`"
              >Системное</span
            >
          </div>
        </div>
        <div
          v-if="notification.createdAt"
          class="modal-notification-info__right"
          :data-testid="`NotificationMessage-${notification.id}-Info-Right`"
        >
          <div class="modal-notification-date">
            <time
              :datetime="notification.createdAt"
              class="modal-notification-date-text"
              :data-testid="`NotificationMessage-${notification.id}-Date`"
              >{{ getLocalDateAndTime(notification.createdAt, true) }}</time
            >
          </div>
        </div>
      </div>

      <div
        class="modal-notification-content"
        :data-testid="`NotificationMessage-${notification.id}-Content`"
        @click="toggleExpand"
      >
        <div
          class="modal-notification-title"
          :data-testid="`NotificationMessage-${notification.id}-Title`"
        >
          <YTooltip
            class="modal-notification-tooltip"
            position="top-left"
            :data-testid="`NotificationMessage-${notification.id}-Title-Tooltip`"
            :hint="severityLabels[notification.severity]"
          >
            <YIcon
              class="modal-notification-icon"
              :data-testid="`NotificationMessage-${notification.id}-Title-Icon`"
              :name="icons[notification.severity]"
            />
          </YTooltip>
          <span
            class="modal-notification-title-text"
            :data-testid="`NotificationMessage-${notification.id}-Title-Text`"
            >{{ notification.title }}</span
          >
        </div>
        <div class="modal-notification-description">
          <div
            ref="descriptionRef"
            class="modal-notification-description-text"
            :class="{
              'modal-notification-description-text--expanded': isExpanded
            }"
            :style="{
              '--notification-description-collapsed-height': `${collapsedDescriptionHeight}px`
            }"
          >
            {{ notification.description }}
          </div>
        </div>
      </div>
      <div class="modal-notification-chevron-overlay">
        <YIcon
          v-if="isOverflowing"
          class="modal-notification-chevron-btn"
          :class="{
            'modal-notification-chevron-btn--expanded': isExpanded
          }"
          :name="'right-small'"
          role="button"
          tabindex="0"
          :aria-expanded="isExpanded"
          :aria-label="
            isExpanded ? 'Свернуть сообщение' : 'Развернуть сообщение'
          "
          @keydown.enter.stop.prevent="toggleExpand"
          @keydown.space.stop.prevent="toggleExpand"
          @mousedown.prevent
          @click.stop="toggleExpand"
        />
      </div>
    </div>

    <div
      v-if="canOpen || !notification.isRead"
      class="modal-notification-action-button-wrapper"
    >
      <button
        v-if="!notification.isRead"
        class="modal-notification-action-button"
        :data-testid="`NotificationMessage-${notification.id}-ReadButton`"
        type="button"
        @click.stop="emit('read')"
      >
        Отметить прочитанным
      </button>
      <button
        v-if="canOpen"
        class="modal-notification-action-button"
        :data-testid="`NotificationMessage-${notification.id}-Open`"
        type="button"
        @click.stop="emit('open')"
      >
        Перейти
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { IconNameEnum } from '@pksep/yui';
import Avatar from '@/UI/Avatar/Avatar.vue';
import {
  severityLabels,
  type PopupMessage,
  type Severity
} from '@/api/system-messages';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';

const props = defineProps<{ notification: PopupMessage; canOpen: boolean }>();
const emit = defineEmits<{ read: []; open: [] }>();

const icons: Record<Severity, IconNameEnum> = {
  info: IconNameEnum.info,
  warning: IconNameEnum.refresh,
  emergency: IconNameEnum.exitCircle,
  success: IconNameEnum.addPlus
};

const descriptionRef = ref<HTMLElement | null>(null);
const collapsedDescriptionHeight = ref(18);
const isExpanded = ref(false);
const isOverflowing = ref(false);
let observer: ResizeObserver | undefined;

function checkOverflow(): void {
  const element = descriptionRef.value;
  if (!element || !element.clientWidth) return;

  collapsedDescriptionHeight.value =
    Math.ceil(parseFloat(getComputedStyle(element).lineHeight)) + 2;
  if (isExpanded.value) return;

  isOverflowing.value = element.scrollWidth > element.clientWidth;
}

function toggleExpand(): void {
  if (isOverflowing.value) isExpanded.value = !isExpanded.value;
}

onMounted(() => {
  observer = new ResizeObserver(checkOverflow);
  if (descriptionRef.value) observer.observe(descriptionRef.value);
  void document.fonts.ready.then(checkOverflow);
});

watch(
  () => [
    props.notification.description,
    props.notification.isRead,
    isExpanded.value
  ],
  () => nextTick(checkOverflow)
);

onBeforeUnmount(() => observer?.disconnect());
</script>

<style scoped>
.modal-notification {
  --notification-accent: var(--text-brand);
  min-height: 117px;
  height: auto;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 15px;
  width: 527px;
  max-width: 100%;
  background: var(--surface-overlay);
  border-radius: 10px;
  flex: none;
  order: 1;
  flex-grow: 0;
  cursor: pointer;
  border: 0.5px solid var(--notification-accent);
  overflow: hidden;
  overflow-wrap: anywhere;
  gap: 10px;
  isolation: isolate;
  position: relative;
}
.modal-notification-container {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  position: relative;
}

.modal-notification--unread {
  background: color-mix(
    in srgb,
    var(--notification-accent) 10%,
    var(--surface-overlay)
  );
  border-width: 1px;
  min-height: 147px;
}

.modal-notification--expanded {
  overflow: visible;
}

.modal-notification-info {
  display: flex;
  width: 100%;
  align-items: center;
  min-width: 0;
}

.modal-notification-info__left {
  display: flex;
  flex-grow: 1;
  column-gap: 5px;
  min-width: 0;
}

.modal-notification-info__right {
  flex-shrink: 0;
  padding-left: 5px;
}

.modal-notification-avatar {
  border-radius: 50%;
  height: 30px;
  width: 30px;
}

.modal-notification-avatar-img {
  height: 30px !important;
  width: 30px !important;
  min-height: 30px !important;
  min-width: 30px !important;
  object-fit: cover;
}

.modal-notification-author {
  display: flex;
  align-items: center;
  min-width: 0;
}

.modal-notification-author-name {
  display: block;
  font-weight: 600;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.modal-notification-date-text {
  color: var(--text-secondary);
  font-size: 14px;
}

.modal-notification-content {
  min-height: 0;
  flex-grow: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  gap: 5px;
  cursor: pointer;
}

.modal-notification--expanded .modal-notification-content,
.modal-notification--expanded .modal-notification-description {
  overflow: visible;
}

.modal-notification-title {
  display: flex;
  align-items: center;
  min-width: 0;
  position: relative;
  z-index: 1;
}

.modal-notification-tooltip {
  flex-shrink: 0;
  padding-left: 6px;
  padding-right: 9px;
  height: 20px;
}

.modal-notification-icon {
  width: 20px !important;
  height: 20px !important;
  opacity: 0.8;
}

.modal-notification-title-text {
  display: block;
  min-width: 0;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.modal-notification[data-severity='success'] {
  --notification-accent: var(--status-success);
}

.modal-notification[data-severity='warning'] {
  --notification-accent: var(--status-warning);
}

.modal-notification[data-severity='emergency'] {
  --notification-accent: var(--status-errorDark);
}

.modal-notification-title-text,
.modal-notification-icon {
  color: var(--notification-accent);
}

.modal-notification-description {
  position: relative;
  min-height: 0;
  overflow: hidden;
  z-index: 3;
  padding-left: 35px;
  padding-right: 27px;
}

.modal-notification-description-text {
  max-height: var(--notification-description-collapsed-height, 18px);
  overflow: hidden;
  margin: 0;
  font-size: 14px;
  line-height: 120%;
  color: var(--color-text-secondary);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.modal-notification-description-text--expanded {
  display: block;
  max-height: none;
  opacity: 1;
  overflow: visible;
  white-space: normal;
}

.modal-notification-action-button-wrapper {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
}

.modal-notification-action-button {
  all: unset;
  font-weight: 500;
  font-size: 14px;
  color: var(--notification-accent);
  padding: 6px 12px;
  border: 1px solid currentColor;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
}

.modal-notification-action-button:hover,
.modal-notification-action-button:focus-visible {
  background: var(--notification-accent);
  border-color: var(--notification-accent);
  color: var(--surface-overlay);
}

.modal-notification-chevron-overlay {
  position: absolute;
  right: 0;
  bottom: 0;
  z-index: 4;
  height: 22px;
  width: 22px;
}

.modal-notification-chevron-btn {
  width: 22px;
  height: 22px;
  padding: 3px;
  border-radius: 6px;
  color: var(--text-primary);
  background: var(--action-disabled-bg);
  cursor: pointer;
  z-index: 4;
}
.modal-notification-chevron-btn:hover {
  background-color: var(--accordion-button-hover-background-color);
}
.modal-notification-chevron-btn:active {
  color: var(--accordion-button-active-color);
  background-color: var(--accordion-button-active-background-color);
}
.modal-notification-chevron-btn {
  transition: all 0.2s ease;
}
.modal-notification-chevron-btn--expanded {
  transform: rotate(90deg);
}
</style>
