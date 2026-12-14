<script setup lang="ts">
import { computed, inject } from 'vue'
import type { Resume } from '@/types/resume'
import PhotoImg from '@/components/PhotoImg.vue'
import { useTemplateStyles } from '@/template'

const resume = inject('resume') as Resume

const { resumeStyles: styles, getSectionItems } = useTemplateStyles(resume)

// 按 order 排序，基础信息单独处理
const sortedSections = computed(() =>
  [...resume.menuSections]
    .filter(s => s.id !== 'basic')
    .sort((a, b) => parseInt(a.order) - parseInt(b.order)),
)

/** 取模块下可见条目 */
const visibleItems = (sectionId: string) =>
  getSectionItems(sectionId).filter(i => i.visible)

/** 拼接副标题（学位 / 部门 / 角色等） */
const subtitles = (item: { subMain?: string[] }) =>
  [item.subMain?.[1], item.subMain?.[2]].filter(Boolean).join(' · ')

/** 右上角联系方式，过滤空值 */
const contacts = computed(() =>
  [
    { label: '电话', value: resume.basic.phone },
    { label: '邮箱', value: resume.basic.email },
    { label: '城市', value: resume.basic.address },
  ].filter(c => c.value),
)
</script>

<template>
  <div class="editorial-resume">
    <!-- 大字报头：姓名 + 右侧联系方式 -->
    <header class="masthead">
      <PhotoImg
        v-if="resume.basic.photoConfig.visible"
        class="photo"
        :url="resume.basic.photo"
        :width="resume.basic.photoConfig.width"
        :height="resume.basic.photoConfig.height"
        :radius="
          resume.basic.photoConfig.borderRadius ||
          resume.basic.photoConfig.customBorderRadius
        "
      />
      <div class="masthead-info">
        <h1 class="name">{{ resume.basic.name }}</h1>
        <p v-if="resume.basic.position" class="position">
          {{ resume.basic.position }}
        </p>
      </div>
      <div v-if="contacts.length" class="masthead-contact">
        <p v-for="c in contacts" :key="c.label" class="contact-row">
          <span class="label">{{ c.label }}</span>
          <span>{{ c.value }}</span>
        </p>
      </div>
    </header>

    <main class="resume-body">
      <section
        v-for="section in sortedSections"
        :key="section.id"
        class="section"
      >
        <h2 class="section-title">
          <span class="mark"></span>{{ section.title }}
        </h2>

        <article
          v-for="item in visibleItems(section.id)"
          :key="item.id"
          class="entry"
        >
          <!-- 左列时间，右列内容，形成杂志式分栏 -->
          <span class="entry-date">{{ item.subMain?.[3] }}</span>
          <div class="entry-main">
            <h3 v-if="item.subMain?.[0]" class="entry-title">
              {{ item.subMain[0] }}
            </h3>
            <p v-if="subtitles(item)" class="entry-sub">
              {{ subtitles(item) }}
            </p>
            <p v-if="item.address" class="entry-link">{{ item.address }}</p>
            <div
              v-if="item.description"
              class="description"
              v-html="item.description"
            ></div>
          </div>
        </article>
      </section>
    </main>
  </div>
</template>

<style lang="scss" scoped>
.editorial-resume {
  background: #fff;
  color: #374151;
  font-size: v-bind('styles.baseFontSize');
  line-height: v-bind('styles.baseLineHeight');

  .masthead {
    display: flex;
    align-items: flex-end;
    gap: 20px;
    padding-bottom: 14px;
    margin-bottom: calc(v-bind('styles.baseModuleSpacing') + 8px);
    border-bottom: 2px solid v-bind('styles.themeColor');

    .photo {
      flex: none;
    }

    .masthead-info {
      flex: 1;
      min-width: 0;
    }

    .name {
      margin: 0 0 4px;
      font-size: calc(v-bind('styles.titleFontSize') * 2.4);
      font-weight: 800;
      line-height: 1.1;
      letter-spacing: -1px;
      color: #111827;
    }

    .position {
      margin: 0;
      font-size: v-bind('styles.subTitleFontSize');
      letter-spacing: 3px;
      color: #6b7280;
    }

    .masthead-contact {
      flex: none;
      text-align: right;
      font-size: 12px;
      color: #4b5563;

      p {
        margin: 0 0 4px;

        &:last-child {
          margin-bottom: 0;
        }
      }

      .label {
        margin-right: 6px;
        color: #9ca3af;
      }
    }
  }

  .resume-body {
    .section {
      margin-bottom: v-bind('styles.baseModuleSpacing');

      &:last-child {
        margin-bottom: 0;
      }

      .section-title {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 10px;
        font-size: v-bind('styles.subTitleFontSize');
        font-weight: 700;
        letter-spacing: 3px;
        color: #111827;

        .mark {
          flex: none;
          width: 10px;
          height: 10px;
          background: v-bind('styles.themeColor');
        }

        &::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #e5e7eb;
        }
      }
    }

    .entry {
      display: grid;
      grid-template-columns: 88px 1fr;
      gap: 12px;
      margin-bottom: v-bind('styles.paragraphSpacing');

      &:last-child {
        margin-bottom: 0;
      }

      .entry-date {
        padding-top: 2px;
        font-size: 12px;
        color: #9ca3af;
        letter-spacing: 0.5px;
      }

      .entry-main {
        min-width: 0;

        .entry-title {
          margin: 0 0 2px;
          font-size: v-bind('styles.subTitleFontSize');
          font-weight: 600;
          color: #111827;
        }

        .entry-sub {
          margin: 0 0 4px;
          font-size: calc(v-bind('styles.baseFontSize') - 1px);
          color: #6b7280;
        }

        .entry-link {
          margin: 0 0 4px;
          font-size: 12px;
          color: #9ca3af;
          word-break: break-all;
        }

        .description {
          color: #4b5563;
          line-height: v-bind('styles.baseLineHeight');

          :deep(p) {
            margin: 0 0 4px;
          }

          :deep(ul) {
            margin: 4px 0;
            padding-left: 18px;
          }

          :deep(li) {
            margin-bottom: 4px;

            &::marker {
              color: v-bind('styles.themeColor');
            }
          }
        }
      }
    }
  }
}
</style>
