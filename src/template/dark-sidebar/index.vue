<script setup lang="ts">
import { computed, inject } from 'vue'
import type { Resume } from '@/types/resume'
import PhotoImg from '@/components/PhotoImg.vue'
import { useTemplateStyles } from '@/template'

const resume = inject('resume') as Resume

const { resumeStyles: styles, getSectionItems } = useTemplateStyles(resume)

// 技能在侧栏展示，主内容区过滤掉
const sortedSections = computed(() =>
  [...resume.menuSections]
    .filter(s => s.id !== 'basic' && s.id !== 'skills')
    .sort((a, b) => parseInt(a.order) - parseInt(b.order)),
)

/** 技能内容是否为空（去掉 HTML 标签后判断） */
const hasSkills = computed(
  () => resume.skills?.replace(/<[^>]+>/g, '').trim().length > 0,
)

/** 取模块下可见条目 */
const visibleItems = (sectionId: string) =>
  getSectionItems(sectionId).filter(i => i.visible)

/** 拼接副标题（学位 / 部门 / 角色等） */
const subtitles = (item: { subMain?: string[] }) =>
  [item.subMain?.[1], item.subMain?.[2]].filter(Boolean).join(' · ')

/** 侧栏联系方式，过滤空值 */
const contacts = computed(() =>
  [resume.basic.phone, resume.basic.email, resume.basic.address].filter(Boolean),
)
</script>

<template>
  <div class="dark-sidebar-resume">
    <!-- 深色侧栏：头像 + 基本信息 + 技能 -->
    <aside class="sidebar">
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
      <h1 class="name">{{ resume.basic.name }}</h1>
      <p v-if="resume.basic.position" class="position">
        {{ resume.basic.position }}
      </p>

      <div v-if="contacts.length" class="side-block">
        <h2 class="side-title">联系方式</h2>
        <p v-for="c in contacts" :key="c" class="contact-row">{{ c }}</p>
      </div>

      <div v-if="hasSkills" class="side-block">
        <h2 class="side-title">技能特长</h2>
        <div class="skills" v-html="resume.skills"></div>
      </div>
    </aside>

    <!-- 右侧主内容 -->
    <main class="main">
      <section v-for="section in sortedSections" :key="section.id" class="section">
        <h2 class="section-title">{{ section.title }}</h2>

        <article
          v-for="item in visibleItems(section.id)"
          :key="item.id"
          class="entry"
        >
          <div v-if="item.subMain?.[0]" class="entry-head">
            <span class="entry-title">{{ item.subMain[0] }}</span>
            <span class="entry-date">{{ item.subMain[3] }}</span>
          </div>
          <p v-if="subtitles(item)" class="entry-sub">{{ subtitles(item) }}</p>
          <p v-if="item.address" class="entry-link">{{ item.address }}</p>
          <div
            v-if="item.description"
            class="description"
            v-html="item.description"
          ></div>
        </article>
      </section>
    </main>
  </div>
</template>

<style lang="scss" scoped>
.dark-sidebar-resume {
  // flex:1 让侧栏深色背景撑满整张 A4 纸
  display: flex;
  flex: 1;
  background: #fff;
  color: #374151;
  font-size: v-bind('styles.baseFontSize');
  line-height: v-bind('styles.baseLineHeight');

  .sidebar {
    flex: none;
    width: 34%;
    max-width: 240px;
    padding: 26px 18px;
    background: linear-gradient(165deg, #232b3a 0%, #131821 100%);
    color: #cbd5e1;

    .photo {
      display: block;
      margin: 0 auto 14px;
      border: 2px solid rgba(255, 255, 255, 0.25);
    }

    .name {
      margin: 0 0 4px;
      font-size: calc(v-bind('styles.titleFontSize') * 1.5);
      font-weight: 600;
      letter-spacing: 2px;
      text-align: center;
      color: #fff;
    }

    .position {
      margin: 0 0 20px;
      font-size: 13px;
      text-align: center;
      color: #9fb3d1;
    }

    .side-block {
      margin-bottom: 18px;

      &:last-child {
        margin-bottom: 0;
      }

      .side-title {
        margin: 0 0 10px;
        padding-bottom: 6px;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 2px;
        color: #fff;
        border-bottom: 1px solid rgba(255, 255, 255, 0.18);
      }

      .contact-row {
        margin: 0 0 6px;
        font-size: 12px;
        line-height: 1.6;
        color: #a9b8cd;
        word-break: break-all;
      }

      .skills {
        font-size: 12px;
        color: #b9c6d8;

        :deep(ul) {
          margin: 0;
          padding: 0;
          list-style: none;
        }

        :deep(li) {
          margin-bottom: 8px;
          line-height: 1.6;
        }

        :deep(p) {
          margin: 0;
        }

        :deep(strong) {
          color: #fff;
        }
      }
    }
  }

  .main {
    flex: 1;
    min-width: 0;
    padding: 26px 22px;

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
        font-weight: 600;
        letter-spacing: 1px;
        color: v-bind('styles.themeColor');

        // 左侧色条与右侧细线构成标题分隔线
        &::before {
          content: '';
          flex: none;
          width: 4px;
          height: 14px;
          border-radius: 2px;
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
      margin-bottom: v-bind('styles.paragraphSpacing');

      &:last-child {
        margin-bottom: 0;
      }

      .entry-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;

        .entry-title {
          font-weight: 600;
          color: #111827;
        }

        .entry-date {
          flex: none;
          font-size: 12px;
          color: #9ca3af;
        }
      }

      .entry-sub {
        margin: 2px 0 0;
        font-size: calc(v-bind('styles.baseFontSize') - 1px);
        color: #6b7280;
      }

      .entry-link {
        margin: 2px 0 0;
        font-size: 12px;
        color: v-bind('styles.themeColor');
        word-break: break-all;
      }

      .description {
        margin-top: 6px;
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
</style>
