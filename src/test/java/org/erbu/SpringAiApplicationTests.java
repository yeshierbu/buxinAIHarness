package org.erbu;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;
import org.erbu.controller.ChatHistoryController;
import org.erbu.controller.HealthController;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class SpringAiApplicationTests {

    @Autowired
    private ApplicationContext applicationContext;

    @Autowired
    private HealthController healthController;

    @Autowired
    private ChatHistoryController chatHistoryController;

    @Test
    @DisplayName("Spring 容器能启动")
    void contextLoads() {
        assertThat(applicationContext).isNotNull();
    }

    @Test
    @DisplayName("核心 AI Bean 完整注册")
    void coreAiBeansRegistered() {
        assertThat(applicationContext.getBeanNamesForType(ChatClient.class))
                .containsExactlyInAnyOrder("chatClient", "gameChatClient", "pdfChatClient", "serviceChatClient");
        assertThat(applicationContext.getBean(ChatMemory.class)).isNotNull();
        assertThat(applicationContext.getBean(VectorStore.class)).isNotNull();
    }

    @Test
    @DisplayName("健康检查接口可用")
    void healthEndpointsAreAvailable() {
        assertThat(healthController.health()).containsEntry("status", "UP");
        assertThat(healthController.ready()).containsEntry("status", "READY");
    }

    @Test
    @DisplayName("会话历史接口空数据返回空列表")
    void chatHistoryReturnsEmptyListWhenNoHistory() {
        assertThat(chatHistoryController.chatIds("chat")).isEmpty();
    }
}
