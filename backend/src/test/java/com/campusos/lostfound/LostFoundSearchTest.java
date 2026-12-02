package com.campusos.lostfound;

import com.campusos.lostfound.repository.LostFoundItemRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThatCode;

@DataJpaTest
@ActiveProfiles("test")
class LostFoundSearchTest {
    @Autowired
    private LostFoundItemRepository items;

    @Test
    void searchesWithAndWithoutCategory() {
        assertThatCode(() -> items.searchItems(null, null, null, null, PageRequest.of(0, 10)))
                .doesNotThrowAnyException();
        assertThatCode(() -> items.searchItems(null, null, "Electronics", "phone", PageRequest.of(0, 10)))
                .doesNotThrowAnyException();
    }
}
