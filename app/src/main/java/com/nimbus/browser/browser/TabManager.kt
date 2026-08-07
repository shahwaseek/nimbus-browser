package com.nimbus.browser.browser

import com.nimbus.browser.shared.TabInfo
import java.util.concurrent.CopyOnWriteArrayList

class TabManager {
    private val tabsList = CopyOnWriteArrayList<TabInfo>()
    var activeTabId: String? = null
        private set

    init {
        createTab("https://www.google.com")
    }

    fun createTab(url: String = "https://www.google.com"): TabInfo {
        val tab = TabInfo(url = url, isActive = true)
        tabsList.forEach { it.isActive = false }
        tabsList.add(tab)
        activeTabId = tab.id
        return tab
    }

    fun activateTab(id: String): TabInfo? {
        val target = tabsList.firstOrNull { it.id == id } ?: return null
        tabsList.forEach { it.isActive = (it.id == id) }
        activeTabId = id
        target.lastActiveAt = System.currentTimeMillis()
        return target
    }

    fun closeTab(id: String): List<TabInfo> {
        val tab = tabsList.firstOrNull { it.id == id } ?: return getTabs()
        tabsList.remove(tab)

        if (activeTabId == id) {
            val remaining = tabsList.lastOrNull()
            if (remaining != null) {
                activateTab(remaining.id)
            } else {
                createTab("https://www.google.com")
            }
        }
        return getTabs()
    }

    fun updateActiveTabUrl(url: String, title: String? = null) {
        val active = getActiveTab()
        if (active != null) {
            active.url = url
            if (title != null) active.title = title
        }
    }

    fun getActiveTab(): TabInfo? {
        return tabsList.firstOrNull { it.id == activeTabId } ?: tabsList.firstOrNull()
    }

    fun getTabs(): List<TabInfo> {
        return tabsList.toList()
    }
}
