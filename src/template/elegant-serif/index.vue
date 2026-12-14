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

/** 联系方式，过滤空值 */
const contacts = computed(() =>
  [resume.basic.phone, resume.basic.email, resume.basic.address].filter(Boolean),
)
</script>

<template>
  <div class="elegant-serif-resume">
    <!-- 居中式报头，右上角可选证件照 -->
    <header class="resume-header">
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
      <p v-if="contacts.length" class="contact">
        <span v-for="c in contacts" :key="c">{{ c }}</span>
      </p>
    </header>

    <main class="resume-body">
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
.elegant-serif-resume {
  background: #fff;
  color: #1f2937;
  font-size: v-bind('styles.baseFontSize');
  line-height: v-bind('styles.baseLineHeight');

  .resume-header {
    position: relative;
    padding-bottom: 16px;
    margin-bottom: calc(v-bind('styles.baseModuleSpacing') + 10px);
    text-align: center;
    // 双细线呼应衬线的端庄感
    border-bottom: 3px double #dcdcdc;

    .photo {
      position: absolute;
      top: 0;
      right: 0;
    }

    .name {
      margin: 0 0 6px;
      font-family: 'Songti SC', 'Noto Serif SC', Georgia, serif;
      font-size: calc(v-bind('styles.titleFontSize') * 1.9);
      font-weight: 600;
      letter-spacing: 6px;
      // 抵消末字多出的字距，保持视觉居中
      text-indent: 6px;
      color: v-bind('styles.themeColor');
    }

    .position {
      margin: 0 0 10px;
      font-size: v-bind('styles.subTitleFontSize');
      letter-spacing: 2px;
      color: #4b5563;
    }

    .contact {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 4px 18px;
      margin: 0;
      font-size: 13px;
      color: #6b7280;

      span + span {
        position: relative;

        // 用小圆点代替竖线，视觉更轻
        &::before {
          content: '';
          position: absolute;
          top: 50%;
          left: -10px;
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #c9c9c9;
          transform: translateY(-50%);
        }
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
        gap: 10px;
        margin: 0 0 10px;
        font-family: 'Songti SC', 'Noto Serif SC', Georgia, serif;
        font-size: v-bind('styles.subTitleFontSize');
        font-weight: 600;
        letter-spacing: 3px;
        color: v-bind('styles.themeColor');

        &::before {
          content: '';
          flex: none;
          width: 16px;
          height: 1px;
          background: v-bind('styles.themeColor');
        }

        // 右侧延伸细线，形成整段标题的横向节奏
        &::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #e5e5e5;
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
          color: #1f2937;
        }

        .entry-date {
          flex: none;
          font-family: Georgia, serif;
          font-size: 13px;
          color: #8b8b8b;
        }
      }

      .entry-sub {
        margin: 2px 0 0;
        font-size: calc(v-bind('styles.baseFontSize') - 1px);
        font-style: italic;
        color: #6b7280;
      }

      .entry-link {
        margin: 2px 0 0;
        font-size: 12px;
        color: #8b8b8b;
        word-break: break-all;
      }

      .description {
        margin-top: 6px;
        color: #444;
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
