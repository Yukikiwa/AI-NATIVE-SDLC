package com.agentsdlc.ops.dto.task;

import lombok.Data;

import java.util.List;

@Data
public class TaskSplitConfirmRequest {

    private Long requirementId;

    private List<TaskItem> tasks;

    @Data
    public static class TaskItem {

        private String title;

        private String taskType;

        private String description;

        private List<Long> dependencies;
    }
}
