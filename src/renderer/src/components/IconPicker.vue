<script setup>
import { ref, computed } from 'vue'
import { ICON_GROUPS } from '../constants/icons'
import { useStore } from '../store'

const props = defineProps({
  modelValue: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue'])

const store = useStore()
const customIcons = computed(() => store.state.customIcons || [])
const customInput = ref('')

function select(icon) {
  emit('update:modelValue', icon)
}

// 把输入/粘贴的 emoji 收藏进「我的图库」，并直接选中它
async function addCustom() {
  const icon = customInput.value.trim()
  if (!icon) {
    customInput.value = ''
    return
  }
  await store.addCustomIcon(icon)
  customInput.value = ''
  emit('update:modelValue', icon)
}
</script>

<template>
  <div class="icon-picker">
    <div class="picker-top">
      <div class="picker-preview">
        <span class="preview-label">已选</span>
        <span class="preview-icon">{{ modelValue || '🏷️' }}</span>
      </div>
      <div class="custom-add">
        <el-input
          v-model="customInput"
          placeholder="粘贴 emoji 收藏"
          maxlength="4"
          @keyup.enter="addCustom"
        />
        <el-button size="small" type="primary" plain @click="addCustom">＋收藏</el-button>
      </div>
    </div>

    <div class="picker-body">
      <div v-if="customIcons.length" class="icon-group">
        <div class="group-title">⭐ 我的图库</div>
        <div class="icon-grid">
          <button
            v-for="icon in customIcons"
            :key="'c' + icon"
            type="button"
            class="icon-btn"
            :class="{ active: icon === modelValue }"
            @click="select(icon)"
          >
            {{ icon }}
          </button>
        </div>
      </div>

      <div v-for="g in ICON_GROUPS" :key="g.title" class="icon-group">
        <div class="group-title">{{ g.title }}</div>
        <div class="icon-grid">
          <button
            v-for="icon in g.icons"
            :key="icon"
            type="button"
            class="icon-btn"
            :class="{ active: icon === modelValue }"
            @click="select(icon)"
          >
            {{ icon }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.icon-picker {
  width: 100%;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 10px;
  background: #fafbfc;
}
.picker-top {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.picker-preview {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.preview-label {
  font-size: 12px;
  color: #909399;
}
.preview-icon {
  font-size: 26px;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
}
.custom-add {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
}
.picker-body {
  max-height: 220px;
  overflow-y: auto;
}
.icon-group {
  margin-bottom: 10px;
}
.icon-group:last-child {
  margin-bottom: 0;
}
.group-title {
  font-size: 12px;
  color: #909399;
  margin-bottom: 6px;
}
.icon-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.icon-btn {
  width: 32px;
  height: 32px;
  font-size: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  transition: all 0.15s;
  padding: 0;
  line-height: 1;
}
.icon-btn:hover {
  background: #eafaf6;
  border-color: #67c23a;
}
.icon-btn.active {
  background: #67c23a;
  border-color: #67c23a;
}
</style>
